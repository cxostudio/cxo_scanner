import { NextRequest, NextResponse } from 'next/server'
import type { Page } from 'puppeteer-core'
import { OpenRouter } from '@openrouter/sdk'
import { launchPuppeteerBrowser } from '@/lib/puppeteer/launchPuppeteer'
import { prepare as prepareForScan, open as openLikeScan, homeMarket, homeUrl, switchToHome } from '@/lib/scanV2/capture'

/**
 * POST /api/locate: pins scan findings on the page.
 *
 * Runs after the scan, separately from the scan engine (app/api/scan), so it can't change a
 * single pass/fail. One page load, one AI call:
 *   1. open the page at 1440px, close the cookie banner, capture the top of the page
 *   2. list the visible elements with their position (buttons, title, price, reviews, images…)
 *   3. ask the model which listed element each finding is about, or where its fix belongs
 *      (e.g. "no trust badges near the button" → the Add to cart button)
 * The pins are element boxes on that same screenshot, so they always line up.
 */

export const runtime = 'nodejs'
export const maxDuration = 120

const DEVICES = {
  // tall enough for reviews and FAQ further down (drsquatch.com stopped mid-page at 2600)
  desktop: { width: 1440, height: 900, maxHeight: 5200, mobile: false },
  // a phone: the product area runs much longer, so capture deeper
  mobile: { width: 390, height: 844, maxHeight: 7000, mobile: true },
} as const
type Device = keyof typeof DEVICES
const MOBILE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
const DESKTOP_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
const MAX_ELEMENTS = 140

type Box = { x: number; y: number; w: number; h: number }
type Candidate = { id: string; kind: string; zone?: 'buybox' | 'other-product' | 'page'; text: string; box: Box }
type Finding = { id: string; title: string; reason?: string; area?: string }

const CONSENT_WORDS = ['accept', 'allow all', 'agree', 'aceptar', 'accepter', 'tout accepter', 'akzeptieren', 'accetta', 'aceitar', 'ok', 'got it', 'alle akzeptieren', 'accepteren']

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { url?: string; findings?: Finding[]; device?: string; region?: string; limit?: number }
  const device: Device = body.device === 'mobile' ? 'mobile' : 'desktop'
  const D = DEVICES[device]
  const WIDTH = D.width
  const MAX_HEIGHT = D.maxHeight
  const raw = typeof body.url === 'string' ? body.url.trim() : ''
  const findings = (Array.isArray(body.findings) ? body.findings : [])
    .filter((f) => f && typeof f.id === 'string' && typeof f.title === 'string')
    // the free results page pins up to 30; the full report's product page (product + store-wide findings) up to 60
    .slice(0, Math.min(60, Math.max(1, Number(body.limit) || 30)))
  // lab: region 'bottom' returns only a capture of the end of the page (footer examples), no pins
  const bottomOnly = body.region === 'bottom'
  if (!raw || (!findings.length && !bottomOnly)) return NextResponse.json({ error: 'url and findings are required' }, { status: 400 })
  let url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`

  let browser: Awaited<ReturnType<typeof launchPuppeteerBrowser>> | null = null
  try {
    browser = await launchPuppeteerBrowser({ windowSizeArg: `--window-size=${WIDTH},${D.height}` })
    const page = await browser.newPage()
    await page.setViewport({ width: WIDTH, height: D.height, deviceScaleFactor: 1, isMobile: D.mobile, hasTouch: D.mobile })
    const debug: string[] = []
    const withDebugEarly = request.nextUrl.searchParams.get('debug') === '1'
    await page.setUserAgent(D.mobile ? MOBILE_UA : DESKTOP_UA)
    // load it exactly as the scan does (language header, heavy third-party scripts blocked, delayed
    // scripts run): some stores render a blank page to a plain headless load (deathwishcoffee.com)
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' })
    await prepareForScan(page)
    // the store as its home shoppers see it, like the scan (same cookies, no foreign locale folder)
    const home = await homeMarket(url).catch(() => null)
    if (home) {
      url = homeUrl(url, home.country)
      const bare = new URL(url).hostname.replace(/^www\./, '')
      await page.setCookie({ name: 'localization', value: home.country, domain: `.${bare}`, path: '/' }, ...(home.currency ? [{ name: 'cart_currency', value: home.currency, domain: `.${bare}`, path: '/' }] : [])).catch(() => {})
    }
    await openLikeScan(page, url)
    if (home && (await switchToHome(page, home, url).catch(() => false))) await openLikeScan(page, url).catch(() => undefined)
    if (home && homeUrl(page.url(), home.country) !== page.url()) await openLikeScan(page, homeUrl(page.url(), home.country)).catch(() => undefined)
    await new Promise((r) => setTimeout(r, 800))

    // close the cookie banner so it doesn't cover the page we pin on. Consent apps often draw it 2 to 5 s
    // after load, and some inside a shadow root (drsquatch.com: 'Your Privacy'), so look twice now and
    // once more right before the screenshot
    await closeConsent(page)
    await new Promise((r) => setTimeout(r, 1800))
    await closeConsent(page)
    await new Promise((r) => setTimeout(r, 700))
    // if a click still took us off the store, go back to the page we were asked to pin
    try {
      if (new URL(page.url()).host !== new URL(url).host) await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 })
    } catch {}

    // newsletter popups and chat bubbles: Escape, then hide anything fixed that covers the page,
    // and undo the scroll lock popups put on <html>/<body>
    await page.keyboard.press('Escape').catch(() => undefined)
    await page
      .evaluate(() => {
        const vw = window.innerWidth
        const vh = window.innerHeight
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
          const st = getComputedStyle(el)
          if (st.position !== 'fixed') continue // never sticky: buy boxes are often sticky on desktop
          const r = el.getBoundingClientRect()
          const big = r.width * r.height > vw * vh * 0.25
          const z = parseInt(st.zIndex || '0', 10)
          const isHeader = r.top <= 1 && r.height < 160
          // a floating add-to-cart bar is the main button on some phones (gymshark.com): put it back where it
          // sits in the page (under the size picker), so it shows on the full-page shot and pins go on it
          if (/add to (cart|bag|basket)|buy now|ajouter au panier|in winkelwagen|in den warenkorb/i.test(el.innerText || '') && r.height < 160) {
            el.style.setProperty('position', 'static', 'important')
            continue
          }
          void z
          // floating widgets (chat, promo bubbles) in the lower half; full-width sticky add-to-cart bars stay
          const floating = st.position === 'fixed' && !isHeader && r.top > vh * 0.45 && r.width < vw * 0.9
          if ((big && !isHeader) || floating || (st.position === 'fixed' && z > 1000 && !isHeader && r.height < vh * 0.5 && r.top > vh * 0.5)) {
            el.style.setProperty('display', 'none', 'important')
          }
        }
        for (const el of [document.documentElement, document.body]) {
          el.style.setProperty('overflow', 'visible', 'important')
          el.style.setProperty('height', 'auto', 'important')
          el.style.setProperty('position', 'static', 'important')
        }
      })
      .catch(() => undefined)
    await new Promise((r) => setTimeout(r, 300))

    // backdrops that dim the whole page (cookie walls, modals) are often pseudo-elements or
    // classed overlays rather than big fixed boxes: hide those too
    await page
      .addStyleTag({
        content: `
          html::before, html::after, body::before, body::after { display: none !important; }
          html, body, main, #MainContent { filter: none !important; opacity: 1 !important; }
        `,
      })
      .catch(() => undefined)
    // cookie and popup layers by name, but never the page itself: some stores put a "cookie" class on
    // <html> (deathwishcoffee.com: "csm-cookie-embed"), which once blanked the whole screenshot
    await page
      .evaluate(() => {
        const SEL = '[aria-modal="true"], dialog[open], [class*="modal-backdrop" i], [class*="modal__overlay" i], [class*="popup-overlay" i], [id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i], [id*="onetrust" i], [id*="didomi" i], [class*="klaviyo-form" i], [class*="needsclick" i][role="dialog"], [id*="usercentrics" i]'
        const total = document.body ? document.body.querySelectorAll('*').length : 0
        for (const el of Array.from(document.querySelectorAll<HTMLElement>(SEL))) {
          if (el === document.documentElement || el === document.body || el.tagName === 'MAIN' || el.id === 'MainContent') continue
          if (el.querySelector('main, #MainContent, h1') || el.querySelectorAll('*').length > Math.max(400, total * 0.3)) continue
          el.style.setProperty('display', 'none', 'important')
        }
      })
      .catch(() => undefined)
    await page
      .evaluate(() => {
        // anything fixed or absolute that covers most of the viewport with a see-through dark fill
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
          const st = getComputedStyle(el)
          if (st.position !== 'fixed' && st.position !== 'absolute') continue
          const r = el.getBoundingClientRect()
          if (r.width < window.innerWidth * 0.8 || r.height < window.innerHeight * 0.6) continue
          const bg = st.backgroundColor.match(/rgba?\(([^)]+)\)/)
          const parts = bg ? bg[1].split(',').map((x) => parseFloat(x)) : []
          const alpha = parts.length === 4 ? parts[3] : 1
          const dark = parts.length >= 3 && parts[0] + parts[1] + parts[2] < 200
          if (dark && alpha > 0 && alpha < 0.95 && !el.querySelector('img, h1, button')) el.style.setProperty('display', 'none', 'important')
        }
      })
      .catch(() => undefined)

    // Show the page as a shopper sees it after scrolling through it: scroll slowly so lazy sections
    // and scroll-reveal animations fire, then freeze every animation in its finished state.
    await page
      .addStyleTag({
        content: `*, *::before, *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; scroll-behavior: auto !important; }`,
      })
      .catch(() => undefined)
    await page.evaluate(async (h: number) => {
      for (let y = 0; y < h; y += 400) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 180))
      }
      window.scrollTo(0, h)
      await new Promise((r) => setTimeout(r, 400))
    }, MAX_HEIGHT)
    await page
      .evaluate(() => {
        // lazy images that are still empty: load them now
        for (const img of Array.from(document.querySelectorAll<HTMLImageElement>('img'))) {
          img.loading = 'eager'
          const lazy = img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('data-original')
          if (lazy && (!img.currentSrc || img.currentSrc.startsWith('data:'))) img.src = lazy
          const set = img.getAttribute('data-srcset')
          if (set && !img.srcset) img.srcset = set
        }
        // scroll-reveal content still hidden or half faded (AOS, theme "animate" / "reveal" classes):
        // show it in its final state. Only elements with page content, never empty overlays.
        const reveal = /(^|[\s_-])(aos|animate|animated|animation|reveal|fade|appear|scroll-trigger|motion|wow|in-view|lazy)/i
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
          const st = getComputedStyle(el)
          const op = Number(st.opacity)
          if (op >= 1 && st.visibility !== 'hidden') continue
          if (!reveal.test(el.className?.toString() || '') && !el.hasAttribute('data-aos') && !el.hasAttribute('data-cascade')) continue
          if (!(el.innerText || '').trim() && !el.querySelector('img, video, svg')) continue
          // never menus, drawers, pop-ups or anything floating: those are hidden on purpose
          if (st.position === 'fixed' || st.position === 'absolute' || el.closest('header, nav, dialog, aside, [role="dialog"], [aria-modal], [aria-hidden="true"], [class*="drawer" i], [class*="modal" i], [class*="popup" i], [class*="menu" i], [class*="dropdown" i], [class*="tooltip" i]')) continue
          el.style.setProperty('opacity', '1', 'important')
          el.style.setProperty('visibility', 'visible', 'important')
          el.style.setProperty('transform', 'none', 'important')
          el.style.setProperty('clip-path', 'none', 'important')
        }
      })
      .catch(() => undefined)
    await toTop(page)
    await new Promise((r) => setTimeout(r, 600))
    // sticky bars that appear on scroll (add-to-cart bar, back-to-top) would be printed in the middle
    // of a full-page shot: hide everything fixed except the header at the very top
    await page
      .evaluate(() => {
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
          const st = getComputedStyle(el)
          // the screenshot is stitched from screen-sized shots down the page: sticky parts (header,
          // gallery column, buy box) are laid out once, where they sit at the top, or they'd repeat
          if (st.position === 'sticky') { el.style.setProperty('position', 'relative', 'important'); el.style.setProperty('top', 'auto', 'important'); continue }
          if (st.position !== 'fixed') continue
          const r = el.getBoundingClientRect()
          if (r.top <= 1 && r.height < 200) { el.style.setProperty('position', 'absolute', 'important'); continue }
          el.style.setProperty('display', 'none', 'important')
        }
      })
      .catch(() => undefined)
    await new Promise((r) => setTimeout(r, 300))

    if (bottomOnly) {
      await page.evaluate(async () => {
        const end = () => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
        for (let y = 0; y < end(); y += 600) {
          window.scrollTo(0, y)
          await new Promise((r) => setTimeout(r, 120))
        }
        window.scrollTo(0, end())
        await new Promise((r) => setTimeout(r, 600))
        window.scrollTo(0, 0)
      })
      const full = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight))
      const h = Math.min(1800, full)
      const shot = await page.screenshot({ type: 'jpeg', quality: 80, clip: { x: 0, y: full - h, width: WIDTH, height: h }, captureBeyondViewport: true })
      return NextResponse.json({ device, screenshot: `data:image/jpeg;base64,${Buffer.from(shot).toString('base64')}`, width: WIDTH, height: h, pins: [] })
    }

    // ?shot=tall (test): a window as tall as the page, no scrolling at all; the elements are measured
    // on that same layout, so pins and picture match whatever the page does with its height
    const tall = request.nextUrl.searchParams.get('shot') === 'tall'
    if (tall) {
      const fullH = await page.evaluate((m: number) => Math.min(m, Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)), MAX_HEIGHT).catch(() => D.height)
      await page.setViewport({ width: WIDTH, height: Math.max(D.height, fullH), deviceScaleFactor: 1, isMobile: D.mobile, hasTouch: D.mobile })
      await new Promise((r) => setTimeout(r, 900))
      await toTop(page)
    }
    const { candidates, height } = await page.evaluate(
      (maxH: number, maxN: number) => {
        type Zone = 'buybox' | 'other-product' | 'page'
        const out: { id: string; kind: string; zone: Zone; text: string; box: { x: number; y: number; w: number; h: number } }[] = []
        const seen = new Set<Element>()
        // Where the main product's buy box is, so findings about "the add-to-cart button" don't land on a
        // "complete the look" card's button (skims.com: the real button reads "Select a size").
        const OTHER = '[class*="recommend" i], [class*="related" i], [class*="upsell" i], [class*="complete-the-look" i], [class*="shop-the-look" i], [class*="styled" i], [class*="you-may" i], [class*="cross-sell" i], [class*="crosssell" i], [class*="product-card" i], [class*="productcard" i], [class*="card-product" i], [class*="product-grid" i], [class*="recently" i]'
        const h1 = document.querySelector('h1')
        const h1Box = h1?.getBoundingClientRect()
        const near = (el: Element) => {
          if (!h1Box) return 0
          const r = el.getBoundingClientRect()
          return Math.hypot(r.left - h1Box.left, r.top - h1Box.top)
        }
        const addRe = /add to (cart|bag|basket|order)|select (a )?size|buy now|order now|pre-?order|subscri(be|ption)|in den warenkorb|ajouter au panier|in winkelwagen|añadir/i
        const forms = Array.from(document.querySelectorAll('form[action*="/cart/add"], form[class*="product-form" i], form[id*="product-form" i]'))
          .filter((f) => !f.closest(OTHER) && f.getBoundingClientRect().height > 20)
        const buttons = Array.from(document.querySelectorAll('button, [role="button"], input[type="submit"], a'))
          .filter((b) => addRe.test(((b as HTMLElement).innerText || (b as HTMLInputElement).value || b.getAttribute('aria-label') || '').trim()) && !b.closest(OTHER) && !b.closest('header, nav, footer, [role="navigation"]') && b.getBoundingClientRect().width > 60)
        const anchor = (forms.length ? forms : buttons).sort((a, b) => near(a) - near(b))[0] || null
        // the buy box: the smallest block around the anchor that also holds the title, when that block stays a column
        let buybox: Element | null = anchor
        if (anchor && h1) {
          let el: Element | null = anchor
          while (el && el !== document.body) {
            if (el.contains(h1)) {
              const r = el.getBoundingClientRect()
              if (r.height < 2600 && r.width < window.innerWidth * 0.75) buybox = el
              break
            }
            el = el.parentElement
          }
        }
        // no buy button found (unusual label): the widest column around the title that stays a column
        if (!buybox && h1) {
          let el: Element | null = h1.parentElement
          while (el && el !== document.body) {
            const r = el.getBoundingClientRect()
            if (r.width >= window.innerWidth * 0.75 || r.height >= 2600) break
            buybox = el
            el = el.parentElement
          }
        }
        const zoneOf = (el: Element): Zone => (buybox && buybox.contains(el) ? 'buybox' : el.closest(OTHER) ? 'other-product' : 'page')
        const mainCta = anchor ? (anchor.matches('form') ? anchor.querySelector('[type="submit"], button[name="add"], button') : anchor) : null
        const rule = (sel: string, kind: string) => ({ sel, kind })
        const rules = [
          rule('h1', 'title'),
          rule('h2, h3', 'heading'),
          rule('button, [role="button"], input[type="submit"], a[class*="btn"], a[class*="button"]', 'button'),
          rule('[class*="price" i], [data-price]', 'price'),
          rule('[class*="review" i], [class*="rating" i], [class*="star" i], [class*="yotpo" i], [class*="judge" i], [class*="okendo" i]', 'reviews'),
          rule('[class*="badge" i], [class*="trust" i], [class*="guarantee" i], [class*="payment" i]', 'trust'),
          rule('[class*="shipping" i], [class*="delivery" i], [class*="announcement" i]', 'shipping'),
          rule('[class*="breadcrumb" i], nav[aria-label*="bread" i]', 'breadcrumb'),
          rule('select, [class*="swatch" i], [class*="variant" i], fieldset, [class*="option" i]', 'variants'),
          rule('[class*="tab" i], details, [class*="accordion" i], [class*="collapsible" i]', 'tabs'),
          rule('[class*="gallery" i], [class*="media" i], [class*="slider" i]', 'gallery'),
          rule('img, video', 'image'),
          rule('header, nav', 'navigation'),
          rule('[class*="upsell" i], [class*="recommend" i], [class*="related" i], [class*="bundle" i]', 'upsell'),
          rule('[class*="description" i], [class*="benefit" i], [class*="feature" i], ul', 'content'),
          rule('form, input[type="email"]', 'form'),
        ]
        for (const { sel, kind } of rules) {
          for (const el of Array.from(document.querySelectorAll(sel))) {
            if (out.length >= maxN * 2) break
            if (seen.has(el)) continue
            const r = el.getBoundingClientRect()
            const y = r.top + window.scrollY
            const st = getComputedStyle(el)
            if (r.width < 24 || r.height < 12 || y > maxH || r.width > window.innerWidth * 0.98 && r.height > 600) continue
            if (st.visibility === 'hidden' || st.display === 'none' || Number(st.opacity) === 0) continue
            if (kind === 'image' && (r.width < 120 || r.height < 120)) continue
            seen.add(el)
            const text = ((el as HTMLElement).innerText || el.getAttribute('alt') || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60)
            out.push({ id: `e${out.length + 1}`, kind: el === mainCta ? 'MAIN add-to-cart button' : kind, zone: zoneOf(el), text, box: { x: Math.round(r.left + window.scrollX), y: Math.round(y), w: Math.round(r.width), h: Math.round(r.height) } })
          }
        }
        if (mainCta && !seen.has(mainCta)) {
          const r = mainCta.getBoundingClientRect()
          out.unshift({ id: 'e0', kind: 'MAIN add-to-cart button', zone: 'buybox', text: ((mainCta as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60), box: { x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) } })
        }
        // Named areas of the main product, so a finding lands on the whole zone it is about:
        // the price (VAT, discount), the gallery (video, angles, photos), the size picker (fit advice)
        const boxOf = (r: { left: number; top: number; width: number; height: number }) => ({ x: Math.round(r.left + window.scrollX), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) })
        const visible = (el: Element) => {
          const r = el.getBoundingClientRect()
          const st = getComputedStyle(el)
          return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none'
        }
        const scope = buybox || document.body
        const textOf = (el: Element) => ((el as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim()
        // price: the first short money text in the buy box (class "price" first)
        const money = /^(from\s+|vanaf\s+|à partir de\s+)?[€$£]?\s?\d[\d.,\s]*\s?(€|\$|£|eur|usd|gbp|kr|chf)?(\s*incl\.?.*)?$/i
        const priceEl =
          Array.from(scope.querySelectorAll('[class*="price" i], [data-price]')).find((el) => visible(el) && /\d/.test(textOf(el)) && textOf(el).length < 40 && !el.closest(OTHER)) ||
          Array.from(scope.querySelectorAll('span, div, p, s, strong')).find((el) => visible(el) && el.children.length <= 2 && money.test(textOf(el)) && /[€$£]|eur|usd/i.test(textOf(el)) && !el.closest(OTHER)) ||
          null
        if (priceEl) out.unshift({ id: 'a1', kind: 'MAIN price', zone: 'buybox', text: textOf(priceEl).slice(0, 60), box: boxOf(priceEl.getBoundingClientRect()) })
        // gallery: the biggest product image near the top, outside the buy box, grown to its gallery
        // block (the largest ancestor that still leaves out the title and the buy box)
        const imgs = Array.from(document.querySelectorAll('img, video'))
          .filter((el) => visible(el) && !el.closest(OTHER) && !(buybox && buybox.contains(el)))
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          // level with the title: a full-width story image further down is not the gallery (drsquatch.com)
          .filter(({ r }) => r.width >= 180 && r.height >= 180 && r.top + window.scrollY < (h1Box ? h1Box.top + window.scrollY + 600 : 1600))
          .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)
        if (imgs[0]) {
          let g: Element = imgs[0].el
          let p = g.parentElement
          while (p && p !== document.body && !(h1 && p.contains(h1)) && !(buybox && p.contains(buybox)) && p.getBoundingClientRect().height < 2400) {
            g = p
            p = p.parentElement
          }
          out.unshift({ id: 'a2', kind: 'MAIN gallery (all product photos and videos)', zone: 'buybox', text: '', box: boxOf(g.getBoundingClientRect()) })
        }
        // size picker: the union of the size options in the buy box (3 or more)
        const SIZE = /^(xxs|xs|s|m|l|xl|xxl|xxxl|[2-5]xl?|\d{1,2}(\.5)?|\d{2}\/\d{2}|one size|os)$/i
        const sizes = Array.from(scope.querySelectorAll('button, label, li, a, option, [role="radio"], [role="option"]')).filter((el) => visible(el) && SIZE.test(textOf(el)) && !el.closest(OTHER))
        if (sizes.length >= 3) {
          const rs = sizes.map((el) => el.getBoundingClientRect())
          const top = Math.min(...rs.map((r) => r.top))
          const row = rs.filter((r) => r.top - top < 140)
          const left = Math.min(...row.map((r) => r.left))
          // a size row that scrolls sideways on a phone runs past the screen: keep the box on screen
          const right = Math.min(window.innerWidth - 4, Math.max(...row.map((r) => r.right)))
          const bottom = Math.max(...row.map((r) => r.bottom))
          out.unshift({ id: 'a3', kind: 'MAIN size picker', zone: 'buybox', text: sizes.slice(0, 8).map(textOf).join(' '), box: boxOf({ left, top, width: right - left, height: bottom - top }) })
        }
        // the buy box's own lines about delivery, shipping and returns: findings about those topics land on
        // the line itself (even when it is empty or wrong, like 'Get it by: --'), not on the main button
        // delivery-date apps often draw inside a shadow root (AfterShip on drsquatch.com): read the host's shadow text
        const lineText = (el: HTMLElement) => (el.shadowRoot ? Array.from(el.shadowRoot.children).filter((c) => !/^(STYLE|SCRIPT|LINK)$/.test(c.tagName)).map((c) => (c as HTMLElement).innerText || '').join(' ').replace(/\s+/g, ' ').trim() : textOf(el))
        const topicLine = (re: RegExp) =>
          Array.from(scope.querySelectorAll<HTMLElement>('p, div, span, li, small, a, button, [class*="delivery" i], [class*="shipping" i], aftership-aedd, *:not(:defined)'))
            .concat(Array.from(scope.querySelectorAll<HTMLElement>('*')).filter((el) => !!el.shadowRoot))
            .filter((el) => visible(el) && el.getBoundingClientRect().height > 0 && el.children.length <= 4 && !el.closest(OTHER) && re.test(lineText(el)) && lineText(el).length <= 140)
            .sort((a, b) => lineText(a).length - lineText(b).length)[0] || null
        const lines: [string, string, RegExp][] = [
          ['a4', 'MAIN delivery line', /get it by|arriv|delivered|delivery|order (in|within|before|by)|ships (today|in|by|within)|bezorg|levering|livraison|lieferung|entrega/i],
          ['a5', 'MAIN shipping line', /shipping|verzending|versand|envío|livraison (offerte|gratuite)/i],
          ['a6', 'MAIN returns line', /return|retour|rückgabe|devolu|exchange|échange/i],
        ]
        for (const [id, kind, re] of buybox ? lines : []) {
          const el = topicLine(re)
          if (el) out.unshift({ id, kind, zone: 'buybox', text: lineText(el).slice(0, 60), box: boxOf(el.getBoundingClientRect()) })
        }
        const rank = { buybox: 0, page: 1, 'other-product': 2 } as const
        const kept = out.map((c, i) => ({ c, i })).sort((a, b) => rank[a.c.zone] - rank[b.c.zone] || a.i - b.i).slice(0, maxN).map((x) => x.c)
        return { candidates: kept, height: Math.min(maxH, Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)) }
      },
      MAX_HEIGHT,
      MAX_ELEMENTS,
    )

    await closeConsent(page)
    await toTop(page)
    if (withDebugEarly) debug.push(`before shot: ${JSON.stringify(await page.evaluate(() => ({ y: window.scrollY, se: document.scrollingElement?.tagName, seTop: document.scrollingElement?.scrollTop, html: getComputedStyle(document.documentElement).overflowY, body: getComputedStyle(document.body).overflowY, active: (document.activeElement as HTMLElement | null)?.tagName + '.' + String((document.activeElement as HTMLElement | null)?.className || '').slice(0, 40), firstTop: Math.round(document.querySelector('header, [class*="header" i]')?.getBoundingClientRect().top ?? -1), mainTop: Math.round(document.querySelector('main')?.getBoundingClientRect().top ?? -1), chain: (() => { const out: string[] = []; let el: Element | null = document.querySelector('main'); while (el) { const st = getComputedStyle(el); if (el.scrollTop || st.transform !== 'none' || st.position !== 'static' || st.overflowY !== 'visible') out.push(`${el.tagName}.${String(el.className).slice(0, 30)} st${el.scrollTop} ${st.position} ${st.overflowY} ${st.transform.slice(0, 40)}`); el = el.parentElement } return out })(), vv: [window.visualViewport?.offsetTop, window.visualViewport?.pageTop, window.visualViewport?.scale], scrolled: Array.from(document.querySelectorAll('*')).filter((e) => e.scrollTop > 50).map((e) => `${e.tagName}.${String(e.className).slice(0, 30)}#${e.id} ${e.scrollTop}/${e.scrollHeight}`).slice(0, 5) })).catch((e) => String(e)))}`)
    const screenshot = tall
      ? `data:image/jpeg;base64,${await page.screenshot({ type: 'jpeg', quality: D.mobile ? 70 : 72, encoding: 'base64', clip: { x: 0, y: 0, width: WIDTH, height }, captureBeyondViewport: false })}`
      : await stitchedShot(page, WIDTH, height, D.height, D.mobile ? 70 : 72, withDebugEarly ? debug : undefined)

    debug.push(`${candidates.length} elements`)
    const pins = await matchFindings(findings, candidates as Candidate[], screenshot, debug, device)
    const withDebug = request.nextUrl.searchParams.get('debug') === '1'
    return NextResponse.json({ device, screenshot, width: WIDTH, height, pins, ...(withDebug ? { debug, candidates } : {}) })
  } catch (error) {
    console.error('/api/locate error:', error)
    return NextResponse.json({ error: 'Could not place the findings on the page' }, { status: 500 })
  } finally {
    if (browser) await browser.close().catch(() => undefined)
  }
}

/** One AI call: finding → element id. Unknown ids and low-confidence matches are dropped. */


/** One tall screenshot made of screen-sized shots taken while scrolling down, like a shopper sees
 *  the page. A single shot "beyond the viewport" leaves the lower page blank on themes that only
 *  paint what's on screen (brooklinen.com, geteasybird.com): pins then float on an empty page. */
async function stitchedShot(page: Page, width: number, height: number, vh: number, quality: number, log?: string[]): Promise<string> {
  const parts: { y: number; b64: string }[] = []
  await freezeScroll(page, true)
  for (let y = 0; y < height; y += vh) {
    const top = Math.min(y, Math.max(0, height - vh))
    // the page didn't stay there (locked, or its scripts moved it): shoot that band the old way
    let b64 = await shotAt(page, top, quality)
    log?.push(`band ${top}: ${b64 ? 'on screen' : 'fallback'} main ${await page.evaluate(() => Math.round(document.querySelector('main')?.getBoundingClientRect().top ?? -1)).catch(() => -2)}`)
    if (!b64) {
      await toTop(page) // a clip beyond the viewport is only right from the top of the page
      b64 = (await page.screenshot({ type: 'jpeg', quality, encoding: 'base64', clip: { x: 0, y: top, width, height: Math.min(vh, height - top) }, captureBeyondViewport: true }).catch(() => null)) as string | null
    }
    if (b64) parts.push({ y: top, b64 })
    if (top + vh >= height) break
  }
  await freezeScroll(page, false)
  await toTop(page)
  const canvas = await page.browser().newPage()
  try {
    return await canvas.evaluate(
      async (ps: { y: number; b64: string }[], w: number, h: number, q: number) => {
        const cv = document.createElement('canvas')
        cv.width = w
        cv.height = h
        const ctx = cv.getContext('2d')!
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, w, h)
        for (const p of ps) {
          const img = new Image()
          img.src = `data:image/jpeg;base64,${p.b64}`
          await img.decode()
          ctx.drawImage(img, 0, p.y)
        }
        return cv.toDataURL('image/jpeg', q / 100)
      },
      parts, width, height, quality,
    )
  } finally {
    await canvas.close().catch(() => {})
  }
}


/** While screenshots are taken, the page's own scripts can't scroll it (a chat widget or carousel
 *  calling scrollIntoView/focus moved brooklinen.com ~1500px mid-shot); only scrollToY can. */
async function freezeScroll(page: Page, on: boolean) {
  await page
    .evaluate((freeze: boolean) => {
      const w = window as unknown as Record<string, unknown>
      if (freeze && !w.__cxoScroll) {
        w.__cxoScroll = window.scrollTo.bind(window)
        w.__cxoSaved = [window.scrollTo, window.scroll, window.scrollBy, Element.prototype.scrollIntoView, HTMLElement.prototype.focus]
        const noop = () => {}
        window.scrollTo = noop as typeof window.scrollTo
        window.scroll = noop as typeof window.scroll
        window.scrollBy = noop as typeof window.scrollBy
        Element.prototype.scrollIntoView = noop
        const focus = HTMLElement.prototype.focus
        HTMLElement.prototype.focus = function (o?: FocusOptions) { return focus.call(this, { ...(o || {}), preventScroll: true }) }
      } else if (!freeze && w.__cxoSaved) {
        const [a, b, c, d, e] = w.__cxoSaved as [typeof window.scrollTo, typeof window.scroll, typeof window.scrollBy, typeof Element.prototype.scrollIntoView, typeof HTMLElement.prototype.focus]
        window.scrollTo = a; window.scroll = b; window.scrollBy = c; Element.prototype.scrollIntoView = d; HTMLElement.prototype.focus = e
        delete w.__cxoScroll; delete w.__cxoSaved
      }
    }, on)
    .catch(() => {})
}

/** Scroll to y (instant, past a frozen page's scripts) and return where the page really is. */
async function scrollToY(page: Page, y: number): Promise<number> {
  return page
    .evaluate(async (t: number) => {
      const go = ((window as unknown as Record<string, unknown>).__cxoScroll as typeof window.scrollTo | undefined) || window.scrollTo.bind(window)
      go({ top: t, left: 0, behavior: 'instant' as ScrollBehavior })
      // a screenshot right after a scroll can return the frame painted before it: wait for two
      // painted frames at the new position (setTimeout covers a throttled rAF)
      await Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise((r) => setTimeout(r, 400))])
      await new Promise((r) => setTimeout(r, 120))
      return Math.round(window.scrollY)
    }, y)
    .catch(() => -1)
}

/** A screenshot of the screen at y, only if the page stayed at y for the whole shot (3 tries). */
async function shotAt(page: Page, y: number, quality: number): Promise<string | null> {
  for (let i = 0; i < 3; i++) {
    if (Math.abs((await scrollToY(page, y)) - y) > 2) continue
    await page.bringToFront().catch(() => {})
    // captureBeyondViewport defaults to true in Puppeteer: it then shoots a region computed from
    // layout metrics that can lag behind the scroll (the shot came back ~2300px off). The screen, as is.
    const b64 = (await page.screenshot({ type: 'jpeg', quality, encoding: 'base64', captureBeyondViewport: false }).catch(() => null)) as string | null
    const after = await page.evaluate(() => Math.round(window.scrollY)).catch(() => -1)
    if (b64 && Math.abs(after - y) <= 2) return b64
  }
  return null
}

/** Back to the very top, for real: themes with `scroll-behavior: smooth` (brooklinen.com) animate a
 *  plain scrollTo, and a full-page shot taken mid-animation starts lower down, with every pin off. */
async function toTop(page: Page) {
  await page
    .evaluate(async () => {
      for (const el of [document.documentElement, document.body]) el?.style.setProperty('scroll-behavior', 'auto', 'important')
      // a popup or menu can leave the page scroll-locked (overflow: hidden on html/body): unlock it
      for (const el of [document.documentElement, document.body]) {
        if (!el) continue
        const st = getComputedStyle(el)
        if (st.overflowY === 'hidden' || st.overflow === 'hidden') { el.style.setProperty('overflow', 'visible', 'important'); el.style.setProperty('overflow-y', 'visible', 'important') }
        // scroll locks also pin the page (position fixed/absolute) and shift it up by the scroll
        // amount with a negative top: the shot then starts deep down the page (brooklinen.com)
        if (st.position !== 'static' && st.position !== 'relative') { el.style.setProperty('position', 'static', 'important'); el.style.setProperty('top', 'auto', 'important') }
        if (st.position === 'relative' && parseFloat(st.top) < 0) el.style.setProperty('top', '0', 'important')
        if (st.transform && st.transform !== 'none') el.style.setProperty('transform', 'none', 'important')
        if (el === document.body && st.height !== 'auto' && el.scrollHeight > window.innerHeight && el.clientHeight <= window.innerHeight) el.style.setProperty('height', 'auto', 'important')
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      for (let i = 0; i < 20 && window.scrollY > 0; i++) {
        await new Promise((r) => setTimeout(r, 50))
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      }
    })
    .catch(() => {})
}

async function matchFindings(findings: Finding[], candidates: Candidate[], screenshot: string, debug: string[] = [], device: Device = 'desktop') {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey || !candidates.length) {
    debug.push(apiKey ? 'no elements' : 'no OPENROUTER_API_KEY')
    return []
  }
  const list = candidates.map((c) => `${c.id} | ${c.zone ?? 'page'} | ${c.kind} | "${c.text}" | x${c.box.x} y${c.box.y} ${c.box.w}x${c.box.h}`).join('\n')
  const asked = findings.map((f) => `${f.id} | ${f.title}${f.area ? ` | page area: ${f.area}` : ''}${f.reason ? ` | what we saw: ${f.reason.slice(0, 220)}` : ''}`).join('\n')
  const system =
    `You place conversion-audit findings on a screenshot of an e-commerce product page, seen on ${device === 'mobile' ? 'a phone' : 'a desktop screen'}. ` +
    'You get the page screenshot, a list of page elements (id | zone | kind | text | position in px on the screenshot) and a list of findings. ' +
    'Zones: "buybox" is the main product being sold (title, price, variants, the main add-to-cart button and the lines around it); "other-product" is another product\'s card (complete the look, styled with, recommendations, recently viewed); "page" is everything else. ' +
    'A finding about the add-to-cart button, the buy button, price, variants, returns, shipping, guarantees or anything "near the buy button" is about the MAIN product: pick a "buybox" element, and the element marked "MAIN add-to-cart button" when the finding is about the button or what sits near it, whatever text that button shows (it may read "Select a size"). ' +
    'Never pick an "other-product" element unless the finding is about recommendations, cross-sells or product cards. ' +
    'Named areas come first when they fit: a finding about the price, VAT, discounts or price per unit goes on "MAIN price", never on the title; ' +
    'a finding about delivery time or date goes on "MAIN delivery line", about shipping costs on "MAIN shipping line", about returns on "MAIN returns line", when that line exists, even if it is empty or says too little; the main button only when no such line exists; ' +
    'a finding about photos, angles, close-ups, packshots, image proportions or a product video (page area Gallery) goes on "MAIN gallery"; ' +
    'a finding about sizes, fit advice, a size guide or sold-out sizes goes on "MAIN size picker" (or the size guide link when the finding is only about that link). ' +
    'Each finding has a page area from the checklist: stay inside it (Header, Footer, Gallery, Buy box...). ' +
    'For each finding, pick the ONE element the finding is about. If something is missing, pick the element where it should be added ' +
    '(e.g. missing trust badges or free-shipping message → the main add-to-cart button; missing benefits → the product title; missing reviews near title → the product title). ' +
    'Prefer elements in the main product area over header or footer. Never park a finding on the header, menu or breadcrumb unless it is about navigation. ' +
    'If no listed element fits (the finding is about the homepage, the footer, another page or something not in the screenshot), use null: fewer, correct pins beat many vague ones. ' +
    'Answer only JSON: {"pins":[{"finding":"<finding id>","element":"<element id or null>","confidence":0-1}]}'
  try {
    const openRouter = new OpenRouter({ apiKey })
    // the provider fails now and then ("Provider returned error"): try again, then a second model
    const models = [process.env.OPENROUTER_LOCATE_MODEL || 'google/gemini-3.7-flash', 'google/gemini-3.7-flash', 'google/gemini-2.5-pro']
    type Answer = { pins?: { finding?: string; element?: string | null; confidence?: number }[] }
    // a cut-off or garbled answer counts as a failure too: try the next model rather than pin nothing
    let json: Answer | null = null
    let lastErr: unknown = null
    for (const model of models) {
      try {
        const res = await sendOnce(model)
        const content = (res as { choices?: { message?: { content?: unknown } }[] })?.choices?.[0]?.message?.content
        const text = typeof content === 'string' ? content : Array.isArray(content) ? content.map((p: { text?: string }) => p?.text || '').join('') : ''
        debug.push(`ai ${model}: ${text.slice(0, 600)}`)
        json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as Answer
        break
      } catch (e) {
        lastErr = e
        debug.push(`retry after: ${e instanceof Error ? e.message : String(e)}`)
      }
    }
    if (!json) throw lastErr
    async function sendOnce(model: string) {
    return openRouter.chat.send({
      model,
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          content: [
            { type: 'text', text: `ELEMENTS\n${list}\n\nFINDINGS\n${asked}` },
            { type: 'image_url', imageUrl: { url: screenshot } },
          ],
        },
      ],
      temperature: 0,
      // 30 findings need ~2,000 tokens of JSON, and thinking models spend part of the budget
      // before answering: 1,500 cut the answer off mid-array and no pin was placed (Dec 2026)
      maxTokens: 12000,
      reasoning: { effort: 'low' },
      stream: false,
      responseFormat: { type: 'json_object' },
    } as never)
    }
    const byId = new Map(candidates.map((c) => [c.id, c]))
    const ids = new Set(findings.map((f) => f.id))
    const kept = (json.pins ?? [])
      .filter((p) => p.finding && ids.has(p.finding) && p.element && byId.has(p.element) && (p.confidence ?? 1) >= 0.5)
      .sort((a, b) => (b.confidence ?? 1) - (a.confidence ?? 1))
    // at most 3 findings per element: beyond that the model is parking findings it can't place
    const perEl = new Map<string, number>()
    return kept
      .filter((p) => {
        const n = (perEl.get(p.element as string) ?? 0) + 1
        perEl.set(p.element as string, n)
        // named areas (price, gallery, size picker, main button) legitimately carry several findings
        const kind = byId.get(p.element as string)?.kind || ''
        return n <= (kind.startsWith('MAIN') ? 6 : 3)
      })
      .map((p) => ({ findingId: p.finding as string, box: byId.get(p.element as string)!.box }))
  } catch (e) {
    console.error('[locate] matching failed:', e)
    debug.push(`ai error: ${e instanceof Error ? e.message : String(e)}`)
    return []
  }
}


/** Accept or hide the cookie / privacy banner: buttons in the page and in open shadow roots; then any
 *  fixed or absolute box that talks about cookies or privacy and still shows (never the page itself). */
async function closeConsent(page: Page) {
  await page
    .evaluate((words: string[]) => {
      const roots: (Document | ShadowRoot)[] = [document]
      for (const el of Array.from(document.querySelectorAll('*'))) if ((el as Element).shadowRoot) roots.push((el as Element).shadowRoot as ShadowRoot)
      const word = (t: string, w: string) => (w.length <= 3 ? t === w : t === w || t.startsWith(w + ' ') || new RegExp('\\b' + w + '\\b').test(t))
      for (const root of roots) {
        const els = Array.from(root.querySelectorAll<HTMLElement>('button, a, [role="button"], input[type="button"], input[type="submit"]'))
        const hit = els.find((el) => {
          const t = (el.innerText || (el as HTMLInputElement).value || '').trim().toLowerCase()
          const r = el.getBoundingClientRect()
          const href = el.tagName === 'A' ? (el.getAttribute('href') || '').trim() : ''
          if (href && href !== '#' && !href.startsWith('javascript:')) return false
          return t.length > 0 && t.length < 30 && r.width > 0 && r.height > 0 && words.some((w) => word(t, w))
        })
        if (hit) {
          try { hit.click() } catch {}
        }
      }
      const KNOWN = '#onetrust-consent-sdk,#didomi-host,#usercentrics-root,#CybotCookiebotDialog,#lanyard_root,transcend-consent-manager,#truste-consent-track,.osano-cm-window,#termly-code-snippet-support,[id^="sp_message_container"],#iubenda-cs-banner,.cc-window,#cookiescript_injected,#axeptio_overlay,#tarteaucitronRoot,[class*="shopify-pc__banner" i]'
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(KNOWN))) el.style.setProperty('display', 'none', 'important')
      const vw = window.innerWidth
      const vh = window.innerHeight
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
        const st = getComputedStyle(el)
        if (st.position !== 'fixed') continue
        const r = el.getBoundingClientRect()
        if (r.width * r.height < 2000 || r.width * r.height > vw * vh * 0.9) continue
        const t = (el.innerText || el.shadowRoot?.textContent || '').slice(0, 600)
        if (/cookie|privacy|consent|tracking technolog|confidentialit|traceur/i.test(t) && el !== document.body) el.style.setProperty('display', 'none', 'important')
      }
    }, CONSENT_WORDS)
    .catch(() => undefined)
}

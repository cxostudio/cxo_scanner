// Same page, same answer: the AI's verdicts for a product page are kept for 24 hours and reused when
// the same page is scanned again unchanged (a creator re-recording, an owner scanning twice, the free
// scan then the paid report). A verdict is reused only when all three still match:
//   - the page: its text and hidden tab text, numbers left out (view counters, review counts, timers)
//   - the checkpoint: its full definition as the judge reads it (an Airtable edit re-judges it)
//   - the code and model: the deployed commit and the judge model (a deploy re-judges everything)
// Anything else is judged fresh, exactly as before. Measured checks always run again.
// Stored in a private Supabase Storage bucket, one file per page; never blocks a scan (fails open).
// SCAN_MEMORY=off switches it off.
import { createHash } from 'crypto'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { noStoreFetch } from '@/lib/supabaseFetch'
import type { Evidence } from './capture'
import { describe, V2_MODEL, type Rule, type Verdict, type Niche } from './judge'

const BUCKET = 'verdict-memory'
const TTL_MS = 24 * 3600_000

type Memory = { at: number; page: string; shape?: string; build: string; niche: Niche; verdicts: Record<string, { rule: string; verdict: Verdict }> }

const sha = (s: string) => createHash('sha256').update(s).digest('hex')
const on = () => process.env.SCAN_MEMORY !== 'off' && !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY

let client: SupabaseClient | null = null
let ready = false
async function store() {
  if (!client) client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: noStoreFetch } })
  if (!ready) {
    const { error } = await client.storage.createBucket(BUCKET, { public: false })
    if (error && !/already exists|duplicate/i.test(error.message)) throw error
    ready = true
  }
  return client.storage.from(BUCKET)
}

/** The page without its query string, hash or trailing slash: one memory per product page. */
function pageKey(ev: Evidence) {
  try {
    const u = new URL(ev.finalUrl || ev.url)
    return sha(`${u.host.replace(/^www\./, '')}${u.pathname.replace(/\/+$/, '')}`).slice(0, 40)
  } catch {
    return sha(ev.finalUrl || ev.url).slice(0, 40)
  }
}

/** What the page says, numbers and spacing left out: counters and timers change on every load. */
function pageFingerprint(ev: Evidence) {
  const norm = (s: string) => (s || '').replace(/[0-9]+([.,][0-9]+)*/g, '#').replace(/\s+/g, ' ').trim().toLowerCase()
  // what the judge got to see, too: the paid report's capture (cart, checkout, PageSpeed) never reuses the
  // free scan's answers, which were given without those pictures. Only these: the mobile menu picture comes
  // and goes between two scans of the same page, and broke the match (drsquatch.com, 9 Dec)
  const shape = shapeOf(ev)
  return sha(`${shape}\n${norm(ev.text)}\n---\n${norm(ev.hiddenText)}`)
}

function shapeOf(ev: Evidence) {
  return [ev.cartView || ev.cartPage?.length, ev.mobileCartView || ev.mobileCartPage?.length, ev.checkout?.length, ev.mobileCheckout?.length, (ev.facts as Record<string, unknown>)?.pageSpeed].map((x) => (x ? 1 : 0)).join('')
}

const build = () => `${process.env.VERCEL_GIT_COMMIT_SHA || 'local'}|${V2_MODEL()}`
const ruleHash = (r: Rule) => sha(describe(r)).slice(0, 24)

/** Verdicts still valid for this page and these checkpoints, by checkpoint id, and the niche they came with. */
export async function recall(ev: Evidence, rules: Rule[]): Promise<{ verdicts: Map<string, Verdict>; niche?: Niche; miss?: string }> {
  const none = (miss: string) => ({ verdicts: new Map<string, Verdict>(), miss })
  if (!on()) return none('off')
  try {
    const s = await store()
    const { data, error } = await s.download(`${pageKey(ev)}.json`)
    if (error || !data) return none('new')
    const m = JSON.parse(await data.text()) as Memory
    if (Date.now() - m.at > TTL_MS) return none('old')
    if (m.build !== build()) return none('build')
    if (m.page !== pageFingerprint(ev)) return none(m.shape && m.shape !== shapeOf(ev) ? 'capture' : 'page')
    const verdicts = new Map<string, Verdict>()
    for (const r of rules) {
      const hit = m.verdicts[r.id]
      if (hit && hit.rule === ruleHash(r)) verdicts.set(r.id, hit.verdict)
    }
    return { verdicts, niche: m.niche }
  } catch (e) {
    console.warn('[memory] recall failed', String(e).slice(0, 160))
    return none('error')
  }
}

/** Keep this page's AI verdicts (fresh and recalled) for the next scan of the same page. */
export async function remember(ev: Evidence, rules: Rule[], verdicts: Verdict[], niche: Niche, keptAt?: number) {
  if (!on() || !verdicts.length) return
  try {
    const byId = new Map(rules.map((r) => [r.id, r]))
    const out: Memory = { at: keptAt || Date.now(), page: pageFingerprint(ev), shape: shapeOf(ev), build: build(), niche, verdicts: {} }
    for (const v of verdicts) {
      const r = byId.get(v.id)
      if (r && (v.answer === 'pass' || v.answer === 'fail' || v.answer === 'na')) out.verdicts[v.id] = { rule: ruleHash(r), verdict: v }
    }
    const s = await store()
    await s.upload(`${pageKey(ev)}.json`, JSON.stringify(out), { contentType: 'application/json', upsert: true })
  } catch (e) {
    console.warn('[memory] remember failed', String(e).slice(0, 160))
  }
}

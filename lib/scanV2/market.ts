// The store's home market, shared by the capture, the pin screenshots and the best-seller resolver.
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

/** The store's home country and currency (Shopify's /meta.json, bare domain or www): the scanner runs in
 *  Frankfurt, and stores that sell abroad showed us their EU store (rothys.com/en-de, glossier.com/en-de,
 *  EU prices, EU banners). We ask for the store as its home shoppers see it. Null when unknown. */
export async function homeMarket(url: string): Promise<{ country: string; currency: string } | null> {
  let host = ''
  try { host = new URL(url).hostname } catch { return null }
  const bare = host.replace(/^www\./, '')
  for (const h of [host, host === bare ? `www.${bare}` : bare]) {
    try {
      const r = await fetch(`https://${h}/meta.json`, { headers: { 'User-Agent': UA, Accept: 'application/json' }, redirect: 'follow', signal: AbortSignal.timeout(2500) })
      if (!r.ok) continue
      const j = (await r.json()) as { country?: string; currency?: string }
      if (j.country && /^[A-Z]{2}$/.test(j.country)) return { country: j.country, currency: /^[A-Z]{3}$/.test(j.currency || '') ? j.currency! : '' }
    } catch {}
  }
  return null
}

/** Drop a locale folder for another country (/en-de/products/x → /products/x when the store is American);
 *  a folder for the home country (/fr-be on a Belgian store) stays. */
export function homeUrl(url: string, country: string): string {
  try {
    const u = new URL(url)
    const m = u.pathname.match(/^\/([a-z]{2})-([a-z]{2})(?=\/)/i)
    if (m && m[2].toUpperCase() !== country) u.pathname = u.pathname.slice(m[0].length) || '/'
    return u.toString()
  } catch {
    return url
  }
}


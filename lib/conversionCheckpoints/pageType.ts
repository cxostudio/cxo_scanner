/**
 * Pure, dependency-free page-type detection — safe to import on BOTH client and server.
 * The client uses this to build a page-type cache key (`?pageType=…`) so browsers share one
 * cached rule set per page type across all domains, instead of one per exact URL.
 */

export type UrlPageType = 'homepage' | 'product' | 'category' | 'other'

export const URL_PAGE_TYPES: readonly UrlPageType[] = ['homepage', 'product', 'category', 'other']

export function isUrlPageType(v: unknown): v is UrlPageType {
  return typeof v === 'string' && (URL_PAGE_TYPES as readonly string[]).includes(v)
}

export function detectPageTypeFromUrl(url: string): UrlPageType {
  try {
    const parsed = new URL(url)
    const path = parsed.pathname.toLowerCase()
    const cleanPath = path.replace(/^\/|\/$/g, '')
    const segments = cleanPath ? cleanPath.split('/') : []

    if (segments.length === 0) return 'homepage'

    const localeRegex = /^[a-z]{2}(-[a-z]{2,3})?$/i
    if (segments.length === 1 && localeRegex.test(segments[0])) return 'homepage'

    const productPatterns = ['product', 'products', 'item', 'p', 'dp', 'gp', 'sku', 'buy']
    // a collection, even one named "products" (/collections/products): unless a product follows it
    // (/collections/x/products/y is a product page)
    const ci = segments.findIndex((s) => s === 'collections' || s === 'collection')
    if (ci >= 0 && !segments.slice(ci + 2).some((s) => productPatterns.includes(s))) return 'category'
    const hasProductKeyword = segments.some((segment) => productPatterns.includes(segment))
    const hasAmazonASIN = segments.some((segment) => /^[a-z0-9]{10}$/i.test(segment))
    if (hasProductKeyword || hasAmazonASIN) return 'product'
    // non-Shopify product URLs end in an .html slug carrying an article number
    // (espacemode.be/femme/111278-579067-veste-….html, zalando.nl/polo-…-pot22s026-k11.html)
    const last = segments[segments.length - 1] || ''
    if (/\.html?$/.test(last) && /\d{3,}/.test(last) && last.split('-').length >= 3) return 'product'

    const categoryPatterns = [
      'category',
      'categories',
      'collection',
      'collections',
      'catalog',
      'shop',
      'store',
    ]
    const hasCategoryKeyword = segments.some((segment) => categoryPatterns.includes(segment))
    if (hasCategoryKeyword) return 'category'

    return 'other'
  } catch {
    return 'other'
  }
}

/** Test mode (lab view, Draft checkpoints, homepage scanned as is): CXO studio addresses only.
 *  +test addresses used to get it too, until a UGC creator recorded the test mode instead of what
 *  visitors see (Gymshark, 9 Dec): they now get the visitor flow without limits (lib/usage/creators.ts). */
export function isTestEmail(email: string | null | undefined): boolean {
  const e = (email || '').trim().toLowerCase()
  return /@cxo\.studio$/.test(e)
}

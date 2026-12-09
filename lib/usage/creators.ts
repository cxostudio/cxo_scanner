// UGC creators record the free scan exactly as a visitor sees it, as many times as they need.
// Their emails go through the normal visitor flow (homepage → best seller, free checkpoints, results
// email) but skip the daily and per-store limits. The list holds SHA-256 hashes, not the emails, because
// this repo is public. Add one: `printf '%s' 'name@example.com' | shasum -a 256`. A +suffix is ignored,
// so andrew+test@gmail.com counts as andrew@gmail.com.
import { createHash } from 'crypto'

const CREATORS = new Set<string>([
  '4f8ef1c81fbd7b31b5987d73cd5c7e0a82589695df549d03db40f81e5b66b2ee', // Andrew (Billo, Dec 2026)
])

const base = (email: string) => {
  const e = (email || '').trim().toLowerCase()
  const [local, domain] = e.split('@')
  return domain ? `${local.split('+')[0]}@${domain}` : e
}

export function isCreatorEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return CREATORS.has(createHash('sha256').update(base(email)).digest('hex'))
}

/** No scan limits: CXO studio's own addresses, +test addresses and UGC creators. */
export function isLimitFree(email: string | null | undefined): boolean {
  const e = (email || '').trim().toLowerCase()
  return /@cxo\.studio$/.test(e) || /\+test[^@]*@/.test(e) || isCreatorEmail(e)
}

// Outbound prospects: Louis pastes stores, we run the free scan on their best seller (server side, no
// email, so nothing is ever sent to them), and draft one short message per store with the 3 fixes and a
// private results link. Louis sends it himself. Jobs live in scan_jobs with scan_id prospect_<uuid>.
import { randomUUID } from 'crypto'
import { createJob, listJobsByPrefix, type ScanJob } from '@/lib/scanJobs/store'
import { callLink } from '@/lib/call'

const PREFIX = 'prospect_'
type Row = { ruleId: string; ruleTitle: string; reason?: string; status?: string; passed?: boolean; coveredByShopify?: boolean; freeScan?: boolean; checkpoint?: { priority?: string; difficulty?: string } }

export const isProspect = (j: ScanJob) => j.scan_id.startsWith(PREFIX)

export async function createProspect(url: string, name?: string): Promise<ScanJob> {
  const clean = /^https?:\/\//i.test(url) ? url.trim() : `https://${url.trim()}`
  return createJob({ scanId: `${PREFIX}${randomUUID()}`, email: '', url: clean, locale: 'en', origin: 'https://cxo.studio', answers: { prospect: true, bg: true, name: name?.trim() || undefined } })
}

export const listProspects = () => listJobsByPrefix(PREFIX)

const host = (u: string) => { try { return new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, '') } catch { return u } }
// the first sentence of what the scanner saw, short enough for a cold message
const short = (s: string) => { const first = (s || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s/)[0] || ''; return first.length > 170 ? `${first.slice(0, 167).replace(/[ ,;:]+\S*$/, '')}…` : first }
// a cold message leads with what sells (buy box, first screen, product), not the footer
const rank = (r: Row) => (/footer/i.test(`${r.ruleTitle} ${r.reason || ''}`) ? 100 : 0) + (r.checkpoint?.priority === 'High' ? 0 : r.checkpoint?.priority === 'Medium' ? 1 : 2) * 10 + (r.checkpoint?.difficulty === 'Easy' ? 0 : r.checkpoint?.difficulty === 'Moderate' ? 1 : 2)

/** What to show and send for one prospect: score, the 3 fixes, the private link, the message. */
export function prospectView(j: ScanJob) {
  const snap = j.snapshot as { results?: Row[]; scanUrl?: string } | null
  const rows = (snap?.results || []) as Row[]
  const judged = rows.filter((r) => r.status !== 'unknown')
  const fails = judged.filter((r) => r.status !== 'na' && !r.coveredByShopify && !r.passed).sort((a, b) => rank(a) - rank(b))
  // what they will see unlocked on the results page first, then the rest
  const top = [...fails.filter((r) => r.freeScan && rank(r) < 100), ...fails.filter((r) => !r.freeScan && rank(r) < 100), ...fails.filter((r) => rank(r) >= 100)].slice(0, 3)
  const store = host(j.url)
  const link = `https://cxo.studio/scan/results?id=${j.id}`
  const first = (j.answers?.name || '').split(/\s+/)[0]
  const page = snap?.scanUrl && snap.scanUrl !== j.url ? 'your best-selling product page' : 'your product page'
  const message = top.length ? [
    `Hi ${first || 'there'},`,
    '',
    `I ran ${page} on ${store} through our conversion scanner. ${fails.length} of ${judged.length} checks need work. The three I'd fix first:`,
    '',
    ...top.map((r, i) => `${i + 1}. ${short(r.reason || r.ruleTitle)}`),
    '',
    `Your results (private link): ${link}`,
    '',
    `If it's useful, I'm happy to walk you through it in 30 minutes: ${callLink({ source: 'prospect', name: j.answers?.name || null, store })}`,
    '',
    'Louis',
    'CXO studio',
  ].join('\n') : ''
  return {
    id: j.id, url: j.url, store, name: j.answers?.name || '', status: j.status, createdAt: j.created_at, error: (j as { error?: string | null }).error || null,
    scanned: snap?.scanUrl || null, checks: judged.length, issues: fails.length,
    score: judged.length ? Math.round((judged.filter((r) => r.passed || r.status === 'na').length / judged.length) * 100) : null,
    top: top.map((r) => ({ title: r.ruleTitle, reason: short(r.reason || '') })), link, message,
  }
}

// Lab: from a customer scan to what the customer saw (their free scan results, or their paid report).
// Customer scans are saved with source 'free' (scanRef = the free scan id) or 'report' (scanRef = report_<order>__<page>).
import { createClient } from '@supabase/supabase-js'
import { noStoreFetch } from '@/lib/supabaseFetch'

export const isCustomerScanId = (id: string) => /^(free|paid)-/.test(id)

/** scanRef → link to the live page: /scan/results?id=<job> or /scan/report?id=<order job>, plus the buyer/lead email. */
export async function liveLinks(refs: { id: string; source?: string; scanRef?: string }[]): Promise<Record<string, { href: string; email?: string; revenue?: string }>> {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return {}
  const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: noStoreFetch } })
  const wanted = new Map<string, string[]>() // scan_id to look up → lab ids
  for (const r of refs) {
    if (!r.scanRef || (r.source !== 'free' && r.source !== 'report')) continue
    const sid = r.source === 'report' ? r.scanRef.split('__')[0] : r.scanRef
    wanted.set(sid, [...(wanted.get(sid) || []), r.id])
  }
  const out: Record<string, { href: string; email?: string; revenue?: string }> = {}
  const ids = [...wanted.keys()]
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await sb.from('scan_jobs').select('id,scan_id,email,answers').in('scan_id', ids.slice(i, i + 200))
    for (const j of (data || []) as { id: string; scan_id: string; email: string; answers?: Record<string, string> | null }[]) {
      const report = j.scan_id.startsWith('report_')
      for (const labId of wanted.get(j.scan_id) || []) out[labId] = { href: `/scan/${report ? 'report' : 'results'}?id=${j.id}`, email: j.email, revenue: j.answers?.revenue }
    }
  }
  return out
}

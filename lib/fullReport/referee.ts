// Paid report, second judge: once a report page is scanned, a stronger model (Gemini 2.5 Pro by default,
// SCAN_REFEREE_MODEL) judges the same AI checkpoints again, on the evidence saved in the lab. Where the
// two say the opposite (pass vs fail), the report shows "Worth checking" and leaves it out of the score.
// Runs in the page's second step (lib/fullReport/run.ts locatePage), next to the pins, with its own time cap.
import { getTestScan, loadEvidence, saveSecond } from '@/lib/lab/store'
import { judge, REFEREE_MODEL } from '@/lib/scanV2/judge'
import type { Rule } from '@/lib/scanV2/judge'

type Row = { ruleId: string; status?: string; reason?: string; passed?: boolean; by?: string; coveredByShopify?: boolean; check?: boolean; first?: unknown; second?: unknown }

/** The page's results with the second judge applied, or null when it could not run (the page keeps its results). */
export async function refereeResults<T extends Row>(scanId: string, results: T[]): Promise<{ results: T[]; costUsd: number; disagreements: number } | null> {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey || process.env.SCAN_REFEREE === 'off') return null
  const scan = await getTestScan(`paid-${scanId.replace(/[^a-zA-Z0-9_-]/g, '')}`)
  if (!scan) return null
  const ev = await loadEvidence(scan)
  if (!ev) return null
  // only what the AI judged: measured, code checks and Shopify defaults are facts, not opinions
  const aiIds = new Set(results.filter((r) => (r.status === 'pass' || r.status === 'fail') && !r.by && !r.coveredByShopify).map((r) => r.ruleId))
  const rules = (scan.rules as unknown as Rule[]).filter((r) => aiIds.has(r.id))
  if (!rules.length) return null
  const { verdicts, usage } = await judge(ev, rules, apiKey, { model: REFEREE_MODEL(), verify: false })
  const second = new Map(verdicts.map((v) => [v.id, v]))
  // the same second opinions in the lab, for labelling (shown only after you label)
  await saveSecond(scan.id, Object.fromEntries(verdicts.filter((v) => v.answer !== 'unknown').map((v) => [v.id, { answer: v.answer, reason: v.evidence }])), usage.costUsd, REFEREE_MODEL()).catch((e) => console.warn('[report] second opinions not saved to the lab', e))
  let disagreements = 0
  const out = results.map((r) => {
    const v = second.get(r.ruleId)
    if (!v || !aiIds.has(r.ruleId)) return r
    const ref = { answer: v.answer, reason: v.evidence }
    if ((v.answer === 'pass' || v.answer === 'fail') && v.answer !== r.status) {
      disagreements++
      return { ...r, status: 'unknown', passed: false, check: true, first: { answer: r.status as 'pass' | 'fail', reason: r.reason || '' }, second: ref }
    }
    return { ...r, second: ref }
  })
  return { results: out, costUsd: usage.costUsd, disagreements }
}

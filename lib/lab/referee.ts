// Lab: the second judge (referee) on a saved scan. It answers the checkpoints the AI judged, on the same
// evidence, with a stronger model. Shown only after labelling (labels stay blind); where you, the scanner
// and the second judge don't all agree, the case lands in /lab/disputes.
import { getTestScan, loadEvidence, saveSecond } from './store'
import { judge, REFEREE_MODEL, type Rule } from '@/lib/scanV2/judge'

export async function runLabReferee(id: string): Promise<{ checked: number; disagreements: number; costUsd: number }> {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not set')
  const scan = await getTestScan(id)
  if (!scan) throw new Error('Scan not found')
  const ev = await loadEvidence(scan)
  if (!ev) throw new Error('This scan has no saved evidence to judge again')
  // only what the AI judged: measured, code checks and Shopify defaults are facts, not opinions
  const ai = new Set(scan.answers.filter((a) => (a.answer === 'pass' || a.answer === 'fail' || a.answer === 'na') && !a.by && !a.coveredByShopify).map((a) => a.id))
  const rules = (scan.rules as unknown as Rule[]).filter((r) => ai.has(r.id))
  if (!rules.length) return { checked: 0, disagreements: 0, costUsd: 0 }
  const model = REFEREE_MODEL()
  const { verdicts, usage } = await judge(ev, rules, apiKey, { model, verify: false })
  const second: Record<string, { answer: string; reason: string }> = {}
  for (const v of verdicts) if (v.answer !== 'unknown') second[v.id] = { answer: v.answer, reason: v.evidence }
  await saveSecond(scan.id, second, usage.costUsd, model)
  const disagreements = scan.answers.filter((a) => second[a.id] && second[a.id].answer !== a.answer).length
  return { checked: Object.keys(second).length, disagreements, costUsd: usage.costUsd }
}

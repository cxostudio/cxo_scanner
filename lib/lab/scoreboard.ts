// The lab's numbers per checkpoint, in one place: the lab home page, the Airtable sync and the
// GitHub snapshot all read them from here, so the three never disagree.
import { minLabels, verdictOf, VERDICT_LABEL, type Verdict } from '@/lib/lab/verdict'
import { getDecisions, getLabels, getModes, getNotes, getTestScan, listTestScans, type LabDecision, type LabLabel, type LabScan } from '@/lib/lab/store'

export type LoadedScan = { scan: LabScan; labels: Record<string, LabLabel>; notes: Record<string, string>; modes: Record<string, 'blind' | 'review'> }

export type AccRow = {
  id: string
  title: string
  status?: string
  method?: string
  area?: string
  labelled: number
  agree: number
  unknown: number
  flips: number
  runs: number
  /** the scanner said fail, the label said pass or not relevant */
  falseFails: number
  /** the second judge's answer against the same labels (only where it ran) */
  secondLabelled: number
  secondAgree: number
  mismatches: { scan: string; url: string; ai: string; louis: string }[]
}

export type Bias = { blind: { labelled: number; agree: number }; review: { labelled: number; agree: number } }

/** Every scan in the lab with its labels, notes and label modes. A few at a time, with retries:
 *  100+ reads at once made the storage drop some, and those scans silently left the totals. */
export async function loadAllLabScans(): Promise<LoadedScan[]> {
  const list = await listTestScans()
  const readOne = async (id: string) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const scan = await getTestScan(id)
        if (scan) return { scan, labels: await getLabels(id), notes: await getNotes(id), modes: await getModes(id) }
      } catch {}
      await new Promise((r) => setTimeout(r, 300 * (attempt + 1)))
    }
    return null
  }
  const out: LoadedScan[] = []
  for (let i = 0; i < list.length; i += 12) {
    const batch = await Promise.all(list.slice(i, i + 12).map((s) => readOne(s.id)))
    for (const x of batch) if (x) out.push(x as LoadedScan)
  }
  out.sort((a, b) => b.scan.createdAt.localeCompare(a.scan.createdAt))
  return out
}

/** Accuracy per checkpoint: scanner answer vs the label on labelled scans. "skip" labels and the
 *  scanner's "couldn't check" are counted apart, never as agreement or disagreement. */
export function scoreboard(scans: LoadedScan[]): { rows: (AccRow & { min: number; verdict: Verdict })[]; bias: Bias } {
  const acc = new Map<string, AccRow>()
  // seeing the scanner's answer can pull labels toward it: compare agreement on both kinds
  const bias: Bias = { blind: { labelled: 0, agree: 0 }, review: { labelled: 0, agree: 0 } }
  for (const { scan, labels, modes } of scans) {
    const answers = new Map(scan.answers.map((a) => [a.id, a]))
    // the last runs on the same screenshots (two earlier re-judges and the current one): did the answer move?
    const past = (scan.history || []).slice(-2).map((h) => new Map(h.answers.map((a) => [a.id, a.answer])))
    for (const cp of scan.checkpoints) {
      const louis = labels[cp.id]
      if (!louis || louis === 'skip') continue
      const a = answers.get(cp.id)
      const ai = a?.answer || 'unknown'
      const row = acc.get(cp.id) || { id: cp.id, title: cp.title, status: cp.status, method: cp.method, area: cp.area, labelled: 0, agree: 0, unknown: 0, flips: 0, runs: 99, falseFails: 0, secondLabelled: 0, secondAgree: 0, mismatches: [] }
      const seen = [...past.map((m) => m.get(cp.id)).filter(Boolean), ai]
      if (new Set(seen).size > 1) row.flips++
      row.runs = Math.min(row.runs, seen.length)
      row.title = cp.title
      row.status = cp.status
      row.method = cp.method
      if (ai === 'unknown') {
        row.unknown++
        acc.set(cp.id, row)
        continue
      }
      row.labelled++
      const b = bias[modes[cp.id] === 'review' ? 'review' : 'blind']
      b.labelled++
      if (ai === louis) {
        b.agree++
        row.agree++
      } else row.mismatches.push({ scan: scan.id, url: scan.url, ai, louis })
      if (ai === 'fail' && (louis === 'pass' || louis === 'na')) row.falseFails++
      const second = a?.second?.answer
      if (second && second !== 'unknown') {
        row.secondLabelled++
        if (second === louis) row.secondAgree++
      }
      acc.set(cp.id, row)
    }
  }
  const rows = Array.from(acc.values())
    .filter((a) => a.labelled > 0)
    .map((a) => ({ ...a, min: minLabels(a.method), runs: a.runs === 99 ? 1 : a.runs, verdict: verdictOf(a) }))
    .sort((a, b) => a.agree / a.labelled - b.agree / b.labelled)
  return { rows, bias }
}

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return u
  }
}
const WORD: Record<string, string> = { pass: 'pass', fail: 'fail', na: 'not relevant', unknown: "couldn't check", skip: "can't tell" }

/** The written lessons per checkpoint, newest first: dispute decisions (who was right, and why) and
 *  labelling notes. This is the CRO judgement the rules are rewritten from. */
export async function lessonsByCheckpoint(scans: LoadedScan[], ids: string[]): Promise<Map<string, { decisions: LabDecision[]; notes: { at: string; url: string; note: string }[]; text: string }>> {
  const notes = new Map<string, { at: string; url: string; note: string }[]>()
  for (const { scan, notes: n } of scans)
    for (const [id, note] of Object.entries(n)) if (note?.trim()) notes.set(id, [...(notes.get(id) || []), { at: scan.createdAt, url: scan.url, note: note.trim() }])
  const out = new Map<string, { decisions: LabDecision[]; notes: { at: string; url: string; note: string }[]; text: string }>()
  for (let i = 0; i < ids.length; i += 10) {
    const batch = await Promise.all(ids.slice(i, i + 10).map(async (id) => [id, await getDecisions(id).catch(() => [] as LabDecision[])] as const))
    for (const [id, decisions] of batch) {
      const n = notes.get(id) || []
      const lines = [
        ...decisions.map((d) => ({ at: d.at, line: `${d.at.slice(0, 10)} · ${host(d.url)} · ${d.winner === 'you' ? 'label right' : d.winner === 'scanner' ? 'scanner right' : 'second judge right'}, answer ${WORD[d.answer] || d.answer}${d.why ? `: ${d.why}` : ''}` })),
        ...n.map((x) => ({ at: x.at, line: `${x.at.slice(0, 10)} · ${host(x.url)} · note: ${x.note}` })),
      ].sort((a, b) => b.at.localeCompare(a.at))
      out.set(id, { decisions, notes: n, text: lines.map((l) => l.line).join('\n').slice(0, 90000) })
    }
  }
  return out
}

export const verdictName = (v: Verdict) => VERDICT_LABEL[v]

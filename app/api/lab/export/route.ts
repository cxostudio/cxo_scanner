// Knowledge snapshot: everything the scanner has learned, as plain JSON, so it is owned outside any
// tool and versioned. The daily GitHub workflow saves it under knowledge/ in this repo, where every
// rule change shows up as a dated diff (what the rule said before, and its accuracy then).
//   checkpoints: every Airtable checkpoint with its rule fields and synced lab numbers (no images)
//   scoreboard:  the lab's accuracy per checkpoint
//   lessons:     dispute decisions and labelling notes per checkpoint
//   labels:      every labelled scan: url, niche, model, the scanner's and second judge's answers, the labels
// Screenshots stay in Supabase (too heavy for git); scan ids link the two.
import { NextRequest, NextResponse } from 'next/server'
import { cronOrLab } from '@/lib/lab/cronAuth'
import { lessonsByCheckpoint, loadAllLabScans, scoreboard } from '@/lib/lab/scoreboard'
import { getListRecordsBaseUrl } from '@/lib/conversionCheckpoints/getCheckpointRules'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const maxDuration = 300

const apiUrl = () => process.env.API_URL ?? 'https://api.airtable.com/v0/app1HP8C17pAMjacf/Conversion%20Checkpoints'

/** Every checkpoint record, attachments reduced to their file names (the images stay in Airtable). */
async function allCheckpoints(apiKey: string) {
  const base = getListRecordsBaseUrl(apiUrl())
  const out: { id: string; createdTime: string; fields: Record<string, unknown> }[] = []
  let offset = ''
  do {
    const r = await fetch(`${base}?pageSize=100${offset ? `&offset=${offset}` : ''}`, { headers: { Authorization: `Bearer ${apiKey}` }, cache: 'no-store' })
    if (!r.ok) throw new Error(`Airtable ${r.status}: ${(await r.text()).slice(0, 200)}`)
    const d = (await r.json()) as { records: { id: string; createdTime: string; fields: Record<string, unknown> }[]; offset?: string }
    for (const rec of d.records) {
      const fields: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(rec.fields)) {
        if (k === 'Lab synced') continue // changes every day: it would make every snapshot a diff
        fields[k] = Array.isArray(v) && v.length && typeof v[0] === 'object' && v[0] && 'filename' in (v[0] as object) ? (v as { filename: string }[]).map((a) => a.filename) : v
      }
      out.push({ id: rec.id, createdTime: rec.createdTime, fields })
    }
    offset = d.offset || ''
    if (offset) await new Promise((res) => setTimeout(res, 220))
  } while (offset)
  return out.sort((a, b) => a.createdTime.localeCompare(b.createdTime) || a.id.localeCompare(b.id))
}

export async function GET(req: NextRequest) {
  if (!cronOrLab(req)) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const apiKey = process.env.API_KEY
  if (!apiKey) return NextResponse.json({ error: 'API_KEY is not set' }, { status: 500 })
  try {
    const [checkpoints, scans] = await Promise.all([allCheckpoints(apiKey), loadAllLabScans()])
    const { rows, bias } = scoreboard(scans)
    const ids = Array.from(new Set(scans.flatMap(({ scan }) => scan.checkpoints.map((c) => c.id)))).filter((id) => /^rec/.test(id)).sort()
    const lessons = await lessonsByCheckpoint(scans, ids)
    const labelled = scans
      .filter((s) => Object.keys(s.labels).length)
      .map(({ scan, labels, notes, modes }) => ({
        id: scan.id,
        url: scan.url,
        niche: scan.niche,
        source: scan.source || 'test',
        createdAt: scan.createdAt,
        model: scan.history?.length ? scan.history[scan.history.length - 1].model : undefined,
        answers: Object.fromEntries(
          scan.answers
            .filter((a) => labels[a.id])
            .map((a) => [a.id, { scanner: a.answer, reason: a.reason, second: a.second?.answer, secondReason: a.second?.reason, label: labels[a.id], mode: modes[a.id], note: notes[a.id] }]),
        ),
      }))
      .sort((a, b) => a.id.localeCompare(b.id))
    return NextResponse.json({
      about: 'CXO studio scanner knowledge snapshot. Rules: checkpoints[].fields. Accuracy: scoreboard. Lessons: lessons. Training data: labels.',
      counts: { checkpoints: checkpoints.length, scans: scans.length, labelledScans: labelled.length, labels: labelled.reduce((n, s) => n + Object.keys(s.answers).length, 0) },
      checkpoints,
      scoreboard: rows.map(({ mismatches, ...r }) => ({ ...r, mismatches: mismatches.map((m) => m.scan) })).sort((a, b) => a.id.localeCompare(b.id)),
      bias,
      lessons: Object.fromEntries(ids.filter((id) => lessons.get(id)?.text).map((id) => [id, { decisions: lessons.get(id)!.decisions, notes: lessons.get(id)!.notes }])),
      labels: labelled,
    })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

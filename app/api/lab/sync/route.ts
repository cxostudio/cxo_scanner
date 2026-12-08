// Lab → Airtable: writes the lab's numbers and written lessons onto every checkpoint, so the
// knowledge built in the lab sits next to the rule it trains (fields "Lab labelled", "Lab accuracy",
// "Lab false fails", "Lab unstable", "Lab second judge", "Lab verdict", "Lab lessons", "Lab synced").
// The lab stays where labels are made; Airtable is where they are read. Runs from the lab's "Sync to
// Airtable" button, and daily from the GitHub snapshot workflow (Bearer CRON_SECRET).
import { NextRequest, NextResponse } from 'next/server'
import { cronOrLab } from '@/lib/lab/cronAuth'
import { lessonsByCheckpoint, loadAllLabScans, scoreboard, verdictName } from '@/lib/lab/scoreboard'
import { getListRecordsBaseUrl } from '@/lib/conversionCheckpoints/getCheckpointRules'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const maxDuration = 300

const apiUrl = () => process.env.API_URL ?? 'https://api.airtable.com/v0/app1HP8C17pAMjacf/Conversion%20Checkpoints'

async function patchAll(records: { id: string; fields: Record<string, unknown> }[], apiKey: string) {
  const base = getListRecordsBaseUrl(apiUrl())
  const failed: string[] = []
  for (let i = 0; i < records.length; i += 10) {
    const batch = records.slice(i, i + 10)
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await fetch(base, { method: 'PATCH', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ records: batch, typecast: true }) })
      if (r.ok) break
      // Airtable allows 5 requests a second per base: back off and retry
      if (attempt === 2) failed.push(`${batch.map((b) => b.id).join(',')}: ${r.status} ${(await r.text()).slice(0, 200)}`)
      await new Promise((res) => setTimeout(res, 1200 * (attempt + 1)))
    }
    await new Promise((res) => setTimeout(res, 250))
  }
  return failed
}

async function run(req: NextRequest) {
  if (!cronOrLab(req)) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const apiKey = process.env.API_KEY
  if (!apiKey) return NextResponse.json({ error: 'API_KEY is not set' }, { status: 500 })
  try {
    const scans = await loadAllLabScans()
    const { rows } = scoreboard(scans)
    // every checkpoint the lab has anything on: labels, notes or dispute decisions
    const ids = new Set<string>(rows.map((r) => r.id))
    for (const { notes } of scans) for (const id of Object.keys(notes)) ids.add(id)
    for (const { scan } of scans) for (const c of scan.checkpoints) ids.add(c.id)
    const recIds = Array.from(ids).filter((id) => /^rec[A-Za-z0-9]{14}$/.test(id))
    const lessons = await lessonsByCheckpoint(scans, recIds)
    const byId = new Map(rows.map((r) => [r.id, r]))
    const now = new Date().toISOString()
    type Rec = { id: string; fields: Record<string, unknown> }
    const records: Rec[] = recIds
      .map((id): Rec | null => {
        const r = byId.get(id)
        const l = lessons.get(id)
        if (!r && !l?.text) return null
        return {
          id,
          fields: {
            'Lab labelled': r?.labelled ?? 0,
            'Lab accuracy': r && r.labelled ? r.agree / r.labelled : null,
            'Lab false fails': r?.falseFails ?? 0,
            'Lab unstable': r?.flips ?? 0,
            'Lab second judge': r && r.secondLabelled ? r.secondAgree / r.secondLabelled : null,
            'Lab verdict': r ? verdictName(r.verdict) : null,
            'Lab lessons': l?.text || '',
            'Lab synced': now,
          },
        }
      })
      .filter((x): x is Rec => !!x)
    const failed = await patchAll(records, apiKey)
    return NextResponse.json({
      ok: failed.length === 0,
      scans: scans.length,
      labelledScans: scans.filter((s) => Object.keys(s.labels).length).length,
      checkpointsWritten: records.length - failed.length,
      withLessons: records.filter((r) => r.fields['Lab lessons']).length,
      failed,
      at: now,
    })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

export const POST = run
export const GET = run

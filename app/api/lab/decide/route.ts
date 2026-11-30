// Lab: settle a dispute. POST { scan, checkpoint, winner: 'you' | 'scanner' | 'second', why }.
// The label becomes the winner's answer (it stays yours if you were right), the why is kept as the
// scan's note and in the checkpoint's decisions: the material for rewriting its rule.
import { NextRequest, NextResponse } from 'next/server'
import { addDecision, getLabels, getNotes, getTestScan, labAllowed, saveLabels, saveNotes, type LabLabel } from '@/lib/lab/store'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!labAllowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const b = (await req.json().catch(() => ({}))) as { scan?: string; checkpoint?: string; winner?: string; why?: string }
  if (!b.scan || !b.checkpoint || !['you', 'scanner', 'second'].includes(b.winner || '')) return NextResponse.json({ error: 'scan, checkpoint and winner are required' }, { status: 400 })
  try {
    const scan = await getTestScan(b.scan)
    if (!scan) return NextResponse.json({ error: 'Scan not found' }, { status: 404 })
    const a = scan.answers.find((x) => x.id === b.checkpoint)
    if (!a) return NextResponse.json({ error: 'Checkpoint not in this scan' }, { status: 404 })
    const labels = await getLabels(scan.id)
    const you = labels[b.checkpoint] || ''
    const answer = b.winner === 'you' ? you : b.winner === 'scanner' ? a.answer : a.second?.answer || ''
    if (!['pass', 'fail', 'na'].includes(answer)) return NextResponse.json({ error: 'No answer to keep for this choice' }, { status: 400 })
    const why = (b.why || '').trim().slice(0, 500)
    await saveLabels(scan.id, { ...labels, [b.checkpoint]: answer as LabLabel })
    if (why) await saveNotes(scan.id, { ...(await getNotes(scan.id)), [b.checkpoint]: why })
    await addDecision(b.checkpoint, { scan: scan.id, url: scan.url, you, scanner: a.answer, second: a.second?.answer || '', winner: b.winner as 'you' | 'scanner' | 'second', answer, why, at: new Date().toISOString() })
    return NextResponse.json({ ok: true, label: answer })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

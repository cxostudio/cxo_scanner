// Test lab: every saved test scan, with labelling progress and accuracy per checkpoint.
import { NextRequest, NextResponse } from 'next/server'
import { labAllowed, labelQueue } from '@/lib/lab/store'
import { loadAllLabScans, scoreboard } from '@/lib/lab/scoreboard'
import { liveLinks } from '@/lib/lab/links'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const maxDuration = 120

export async function GET(req: NextRequest) {
  if (!labAllowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  try {
    const scans = await loadAllLabScans()
    const { rows: accuracy, bias } = scoreboard(scans)

    // customer scans: link to what the customer saw (free scan results or paid report)
    const links = await liveLinks(scans.map(({ scan }) => ({ id: scan.id, source: scan.source, scanRef: scan.scanRef }))).catch(() => ({} as Awaited<ReturnType<typeof liveLinks>>))
    return NextResponse.json({
      scans: scans.map(({ scan, labels }) => {
        const queue = labelQueue(scan).filter((c) => !c.skip)
        const link = links[scan.id]
        return {
          id: scan.id,
          url: scan.url,
          createdAt: scan.createdAt,
          niche: scan.niche,
          checkpoints: queue.length,
          labelled: queue.filter((c) => labels[c.id]).length,
          source: scan.source || 'test',
          live: link?.href,
          email: link?.email,
          revenue: link?.revenue,
          fails: scan.answers.filter((a) => a.answer === 'fail').length,
          checks: scan.answers.filter((a) => a.check).length,
          costUsd: scan.costUsd,
        }
      }),
      // every note, for the definition fixes
      notes: scans.flatMap(({ scan, notes }) =>
        Object.entries(notes).map(([id, note]) => ({ scan: scan.id, url: scan.url, id, title: scan.checkpoints.find((c) => c.id === id)?.title || id, note })),
      ),
      bias,
      accuracy,
    })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

// Lab: every labelled checkpoint where you, the scanner and the second judge don't all agree.
import { NextRequest, NextResponse } from 'next/server'
import { getLabels, getTestScan, labAllowed, listTestScans } from '@/lib/lab/store'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const maxDuration = 60

export type Dispute = { scan: string; url: string; source?: string; id: string; title: string; you: string; scanner: string; second: string; scannerReason: string; secondReason: string; kind: 'you-vs-both' | 'scanner-wrong' | 'second-wrong' | 'all-differ' }

export async function GET(req: NextRequest) {
  if (!labAllowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  try {
    const list = await listTestScans()
    const out: Dispute[] = []
    let confirmed = 0
    for (let i = 0; i < list.length; i += 12) {
      const batch = await Promise.all(list.slice(i, i + 12).map(async ({ id }) => ({ scan: await getTestScan(id), labels: await getLabels(id) })))
      for (const { scan, labels } of batch) {
        if (!scan?.secondAt) continue
        for (const a of scan.answers) {
          const you = labels[a.id]
          const second = a.second?.answer
          if (!you || you === 'skip' || !second || a.answer === 'unknown') continue
          if (you === a.answer && you === second) { confirmed++; continue }
          const kind = a.answer === second ? 'you-vs-both' : you === second ? 'scanner-wrong' : you === a.answer ? 'second-wrong' : 'all-differ'
          out.push({ scan: scan.id, url: scan.url, source: scan.source, id: a.id, title: scan.checkpoints.find((c) => c.id === a.id)?.title || a.id, you, scanner: a.answer, second, scannerReason: a.reason, secondReason: a.second?.reason || '', kind })
        }
      }
    }
    // you against both judges first: either your label slipped, or the rule says something else than you mean
    const order = { 'you-vs-both': 0, 'all-differ': 1, 'scanner-wrong': 2, 'second-wrong': 3 } as const
    out.sort((x, y) => order[x.kind] - order[y.kind] || x.title.localeCompare(y.title))
    return NextResponse.json({ disputes: out, confirmed })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

// Test lab: every saved test scan, with labelling progress and accuracy per checkpoint.
import { NextRequest, NextResponse } from 'next/server'
import { minLabels, verdictOf } from '@/lib/lab/verdict'
import { getLabels, getModes, getNotes, getTestScan, labAllowed, labelQueue, listTestScans, type LabLabel, type LabScan } from '@/lib/lab/store'
import { liveLinks } from '@/lib/lab/links'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const maxDuration = 120

export async function GET(req: NextRequest) {
  if (!labAllowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  try {
    const list = await listTestScans()
    // read a few scans at a time, with one retry: 100+ scans read all at once made the storage drop
    // some reads, and those scans silently left the totals
    const readOne = async (id: string) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const scan = await getTestScan(id)
          if (scan) return { scan, labels: await getLabels(id), notes: await getNotes(id), modes: await getModes(id) }
        } catch {}
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)))
      }
      return { scan: null, labels: {}, notes: {}, modes: {} }
    }
    const loaded: Awaited<ReturnType<typeof readOne>>[] = []
    for (let i = 0; i < list.length; i += 12) loaded.push(...(await Promise.all(list.slice(i, i + 12).map((s) => readOne(s.id)))))
    const scans = loaded.filter((x): x is { scan: LabScan; labels: Record<string, LabLabel>; notes: Record<string, string>; modes: Record<string, 'blind' | 'review'> } => !!x.scan)
    scans.sort((a, b) => b.scan.createdAt.localeCompare(a.scan.createdAt))

    // accuracy per checkpoint: scanner answer vs Louis's label, on labelled scans ("skip" and
    // the scanner's "couldn't check" are counted apart, never as agreement)
    const acc = new Map<string, { id: string; title: string; status?: string; method?: string; min?: number; area?: string; labelled: number; agree: number; unknown: number; flips: number; runs: number; mismatches: { scan: string; url: string; ai: string; louis: string }[] }>()
    // seeing the scanner's answer can pull labels toward it: compare agreement on both kinds
    const bias = { blind: { labelled: 0, agree: 0 }, review: { labelled: 0, agree: 0 } }
    for (const { scan, labels, modes } of scans) {
      const answers = new Map(scan.answers.map((a) => [a.id, a]))
      // the last runs on the same screenshots (two earlier re-judges and the current one): did the answer move?
      const past = (scan.history || []).slice(-2).map((h) => new Map(h.answers.map((a) => [a.id, a.answer])))
      for (const cp of scan.checkpoints) {
        const louis = labels[cp.id]
        if (!louis || louis === 'skip') continue
        const ai = answers.get(cp.id)?.answer || 'unknown'
        const row = acc.get(cp.id) || { id: cp.id, title: cp.title, status: cp.status, method: cp.method, area: cp.area, labelled: 0, agree: 0, unknown: 0, flips: 0, runs: 99, mismatches: [] }
        const seen = [...past.map((m) => m.get(cp.id)).filter(Boolean), ai]
        if (new Set(seen).size > 1) row.flips++
        row.runs = Math.min(row.runs, seen.length)
        row.title = cp.title
        row.status = cp.status
        // "couldn't check" is not a disagreement: it counts toward coverage, not toward agreement
        if (ai === 'unknown') {
          row.unknown++
          acc.set(cp.id, row)
          continue
        }
        row.labelled++
        const b = bias[modes[cp.id] === 'review' ? 'review' : 'blind']
        b.labelled++
        if (ai === louis) b.agree++
        if (ai === louis) row.agree++
        else row.mismatches.push({ scan: scan.id, url: scan.url, ai, louis })
        acc.set(cp.id, row)
      }
    }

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
      accuracy: Array.from(acc.values())
        .filter((a) => a.labelled > 0)
        .map((a) => ({ ...a, min: minLabels(a.method), runs: a.runs === 99 ? 1 : a.runs, verdict: verdictOf(a) }))
        .sort((a, b) => a.agree / a.labelled - b.agree / b.labelled),
    })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

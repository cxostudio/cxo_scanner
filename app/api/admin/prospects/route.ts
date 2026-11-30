// Prospects (outbound): list them with their message (GET), or add stores (POST { lines: "url, name\n..." }).
// Behind LAB_KEY, like the leads page. Scans run from the page, a few at a time (./run).
import { NextRequest, NextResponse } from 'next/server'
import { createProspect, listProspects, prospectView } from '@/lib/prospects'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

function allowed(key: string | null) {
  const expected = process.env.LAB_KEY?.trim()
  return !!expected && expected.length >= 24 && key === expected
}

export async function GET(req: NextRequest) {
  if (!allowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  try {
    const jobs = await listProspects()
    return NextResponse.json({ prospects: jobs.map(prospectView).reverse() })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error).message || e) }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  if (!allowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const { lines } = (await req.json().catch(() => ({}))) as { lines?: string }
  const items = (lines || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 25).map((l) => {
    const [url, ...rest] = l.split(/[,;\t]/)
    return { url: url.trim(), name: rest.join(' ').trim() }
  }).filter((x) => /\./.test(x.url))
  if (!items.length) return NextResponse.json({ error: 'Paste one store per line: url, optional name' }, { status: 400 })
  const created = await Promise.all(items.map((x) => createProspect(x.url, x.name)))
  return NextResponse.json({ ids: created.map((j) => j.id) })
}

// Prospects: run one store's free scan (best seller, no email, nothing sent). Called by the page, a few at a time.
import { NextRequest, NextResponse } from 'next/server'
import { getJob } from '@/lib/scanJobs/store'
import { runInBackground } from '@/lib/scanJobs/background'
import { isProspect } from '@/lib/prospects'

export const runtime = 'nodejs'
export const maxDuration = 300
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const expected = process.env.LAB_KEY?.trim()
  if (!expected || expected.length < 24 || req.nextUrl.searchParams.get('key') !== expected) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const job = await getJob(req.nextUrl.searchParams.get('id') || '')
  if (!job || !isProspect(job)) return NextResponse.json({ error: 'Not a prospect' }, { status: 404 })
  if (job.status === 'done') return NextResponse.json({ ok: true, status: 'done' })
  await runInBackground(job)
  const after = await getJob(job.id)
  return NextResponse.json({ ok: after?.status === 'done', status: after?.status })
}

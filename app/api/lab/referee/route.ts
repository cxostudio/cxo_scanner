// Lab: run the second judge on one saved scan (POST ?id=), or list the scans that have labels but no
// second opinion yet (GET), for the bulk button on the lab home.
import { NextRequest, NextResponse } from 'next/server'
import { getLabels, getTestScan, labAllowed, listTestScans } from '@/lib/lab/store'
import { runLabReferee } from '@/lib/lab/referee'

export const runtime = 'nodejs'
export const maxDuration = 300
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!labAllowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
  try {
    return NextResponse.json({ ok: true, ...(await runLabReferee(id)) })
  } catch (e) {
    return NextResponse.json({ error: String((e as Error)?.message || e) }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  if (!labAllowed(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Not allowed' }, { status: 403 })
  const list = await listTestScans()
  const todo: string[] = []
  for (let i = 0; i < list.length; i += 12) {
    const batch = await Promise.all(list.slice(i, i + 12).map(async ({ id }) => {
      const [scan, labels] = await Promise.all([getTestScan(id), getLabels(id)])
      return scan && !scan.secondAt && Object.values(labels).some((l) => l && l !== 'skip') ? id : null
    }))
    todo.push(...batch.filter((x): x is string => !!x))
  }
  return NextResponse.json({ todo })
}

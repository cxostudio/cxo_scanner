import type { NextRequest } from 'next/server'
import { labAllowed } from '@/lib/lab/store'

/** Lab APIs that also run on a schedule: the lab key, or the CRON_SECRET bearer token. */
export function cronOrLab(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim()
  if (secret && req.headers.get('authorization') === `Bearer ${secret}`) return true
  return labAllowed(req.nextUrl.searchParams.get('key'))
}

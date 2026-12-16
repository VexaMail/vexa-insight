import { withApiAuth } from '@/services/api'
import { getIngestHealth } from '@/services/ingest'
import { getPollStatusFromDb } from '@/services/job'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export const GET = withApiAuth(async (): Promise<NextResponse> => {
  const { isRunning } = await getPollStatusFromDb()
  return NextResponse.json({ data: await getIngestHealth(isRunning) })
})

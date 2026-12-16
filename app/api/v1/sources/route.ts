import { parseDateRangeParams } from '@/lib/utils'
import { withApiAuth } from '@/services/api'
import { getIpSources } from '@/services/reports'
import { buildIpDateRange } from '@/utils/dates'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const GET = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const { days, fromDate, toDate } = parseDateRangeParams(
      Object.fromEntries(new URL(request.url).searchParams),
    )
    const data = await getIpSources(buildIpDateRange(days, fromDate, toDate))
    return NextResponse.json({ data })
  },
)

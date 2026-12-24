import { parseDateRangeParams } from '@/lib/utils'
import { withApiAuth } from '@/services/api'
import { getIpSources } from '@/services/reports'
import { tableResponse } from '@/utils/api'
import { ipSourcesCsv } from '@/utils/csv'
import { buildIpDateRange } from '@/utils/dates'
import { filterSourcesByCause, parseSourceCause } from '@/utils/ips'
import type { NextRequest, NextResponse } from 'next/server'

export const GET = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const params = Object.fromEntries(new URL(request.url).searchParams)
    const { days, fromDate, toDate } = parseDateRangeParams(params)
    const sources = await getIpSources(buildIpDateRange(days, fromDate, toDate))
    const matching = filterSourcesByCause(
      sources,
      parseSourceCause(params['cause']),
    )
    return tableResponse(request, matching, ipSourcesCsv, 'sending-sources')
  },
)

import { withApiAuth } from '@/services/api'
import { getDomainSummary } from '@/services/reports'
import type { DomainIdRouteParams } from '@/types/api'
import { parseIdParam } from '@/utils/api'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export const GET = withApiAuth(
  async (
    _request: NextRequest,
    context: DomainIdRouteParams,
  ): Promise<NextResponse> => {
    const { domainId: segment } = await context.params
    const domainId = parseIdParam(segment)
    if (domainId == null) {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: 'Invalid domain id' } },
        { status: 400 },
      )
    }
    const summary = await getDomainSummary(domainId)
    if (summary == null) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Domain not found' } },
        { status: 404 },
      )
    }
    return NextResponse.json({
      data: {
        totalMessages: summary.totalMessages,
        passedCount: summary.passedCount,
        failedCount: summary.failedCount,
        passRatePercent: summary.passRatePercent,
      },
    })
  },
)

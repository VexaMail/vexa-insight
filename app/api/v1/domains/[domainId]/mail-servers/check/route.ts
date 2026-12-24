import { MAIL_SERVERS_RATE_LIMIT } from '@/constants/mail-servers'
import { rejectWhenRateLimited, withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { runMailServersCheck } from '@/services/mail-servers'
import { getDomainSummary } from '@/services/reports'
import type { DomainIdRouteParams } from '@/types/api'
import { parseIdParam } from '@/utils/api'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

/** Connects to the domain's mail servers now and stores how they answer. */
export const POST = withApiAuth(
  async (
    request: NextRequest,
    context: DomainIdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('reports:read')
    if (denied) return denied
    const limited = await rejectWhenRateLimited(
      request,
      'mail-servers',
      MAIL_SERVERS_RATE_LIMIT,
    )
    if (limited) return limited
    const domainId = parseIdParam((await context.params).domainId)
    const summary = domainId == null ? null : await getDomainSummary(domainId)
    if (domainId == null || summary == null) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Domain not found' } },
        { status: 404 },
      )
    }
    const report = await runMailServersCheck(domainId, summary.domainName)
    if (report === null) {
      return NextResponse.json(
        {
          error: {
            code: 'DNS_FAILED',
            message: 'DNS did not answer. Try again in a moment.',
          },
        },
        { status: 502 },
      )
    }
    return NextResponse.json({ data: report })
  },
)

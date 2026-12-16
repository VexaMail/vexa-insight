import { SPF_EVALUATION_RATE_LIMIT } from '@/constants/diagnostics'
import { rejectWhenRateLimited, withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { evaluateDomainSpf } from '@/services/diagnostics'
import { getDomainSummary } from '@/services/reports'
import type { DomainIdRouteParams } from '@/types/api'
import { parseIdParam } from '@/utils/api'
import { spfEvaluationInputSchema } from '@/validators/diagnostics'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

/**
 * Evaluates the domain's live SPF record for one sender identity (client IP,
 * MAIL FROM, HELO) and returns the actual result with the lookups this path
 * spent. Read-only and rate limited: each evaluation can fan out to many DNS
 * queries.
 */
export const POST = withApiAuth(
  async (
    request: NextRequest,
    context: DomainIdRouteParams,
  ): Promise<NextResponse> => {
    const denied = await requirePermission('reports:read')
    if (denied) return denied
    const limited = await rejectWhenRateLimited(
      request,
      'spf-evaluation',
      SPF_EVALUATION_RATE_LIMIT,
    )
    if (limited) return limited
    const domainId = parseIdParam((await context.params).domainId)
    const summary = domainId == null ? null : await getDomainSummary(domainId)
    if (summary == null) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Domain not found' } },
        { status: 404 },
      )
    }
    const parsed = spfEvaluationInputSchema.safeParse(
      await request.json().catch(() => null),
    )
    const outcome = parsed.success
      ? await evaluateDomainSpf(summary.domainName, parsed.data)
      : {
          ok: false as const,
          message: parsed.error.issues[0]?.message ?? 'Invalid identity',
        }
    if (!outcome.ok) {
      return NextResponse.json(
        { error: { code: 'INVALID_INPUT', message: outcome.message } },
        { status: 400 },
      )
    }
    return NextResponse.json({ data: outcome.evaluation })
  },
)

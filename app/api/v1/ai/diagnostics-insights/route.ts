import { generateDiagnosticsInsights } from '@/services/ai'
import { withApiAuth } from '@/services/api'
import { requirePermission } from '@/services/auth'
import { getDomainSummary } from '@/services/reports'
import { readJsonOrNull } from '@/utils/api'
import { parseRangeEndDate } from '@/utils/dates'
import { diagnosticsInsightsRequestSchema } from '@/validators/ai'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { aiErrorResponse } from '../aiErrorResponse'
import { checkAiRateLimit } from '../checkAiRateLimit'

/**
 * POST /api/v1/ai/diagnostics-insights
 * Generates AI-powered insights for domain diagnostics.
 * The stored name of `domainId` is the one analysed, whatever `domainName` says.
 * Body: { domainName: string, domainId: number, startDate?: string, endDate?: string }
 */
export const POST = withApiAuth(
  async (request: NextRequest): Promise<NextResponse> => {
    const denied = await requirePermission('ai:invoke')
    if (denied) return denied
    const limited = await checkAiRateLimit(request, 'ai-diag')
    if (limited) return limited
    try {
      const body = await readJsonOrNull(request)
      const parsed = diagnosticsInsightsRequestSchema.safeParse(body)

      if (!parsed.success) {
        return NextResponse.json(
          {
            error: {
              code: 'INVALID_INPUT',
              message:
                'Valid domainName and domainId are required; dates, when sent, must be valid.',
            },
          },
          { status: 400 },
        )
      }

      const { domainId, startDate, endDate } = parsed.data
      const summary = await getDomainSummary(domainId)
      if (summary == null) {
        return NextResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Domain not found' } },
          { status: 404 },
        )
      }
      const result = await generateDiagnosticsInsights({
        domainName: summary.domainName,
        domainId,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: parseRangeEndDate(endDate),
      })

      return NextResponse.json({ data: result })
    } catch (err: unknown) {
      return aiErrorResponse(err, '[ai/diagnostics-insights]')
    }
  },
)

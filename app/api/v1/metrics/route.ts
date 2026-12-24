import { formatPrometheusOutput } from '@/formatters/metrics'
import { withApiAuth } from '@/services/api'
import { getAllowedDomainIds } from '@/services/auth'
import { getMetricsSnapshot } from '@/services/metrics'
import { NextResponse } from 'next/server'

/**
 * Prometheus totals over every domain, so not for a caller restricted to some.
 */
export const GET = withApiAuth(async (): Promise<NextResponse> => {
  if ((await getAllowedDomainIds()) !== null) {
    return NextResponse.json(
      {
        error: {
          code: 'FORBIDDEN',
          message:
            'Metrics cover every domain; your account is limited to some',
        },
      },
      { status: 403 },
    )
  }
  const snapshot = getMetricsSnapshot()
  const body = formatPrometheusOutput(snapshot)
  return new NextResponse(body, {
    status: 200,
    headers: {
      'content-type': 'text/plain; version=0.0.4; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
})

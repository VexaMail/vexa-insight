import { getDomainSummary } from '@/services/reports'
import type {
  ApiHandler,
  DomainIdRouteParams,
  VisibleDomainHandler,
} from '@/types/api'
import { parseIdParam } from '@/utils/api'
import { NextResponse } from 'next/server'
import { withApiAuth } from './withApiAuth'

/**
 * Authenticated `/domains/{domainId}/…` route that runs only for a domain in
 * the caller's allow-list: 400 for a malformed id, 404 for any other domain.
 */
export function withVisibleDomain(
  handler: VisibleDomainHandler,
): ApiHandler<[DomainIdRouteParams]> {
  return withApiAuth(async (request, context: DomainIdRouteParams) => {
    const domainId = parseIdParam((await context.params).domainId)
    if (domainId == null) {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: 'Invalid domain id' } },
        { status: 400 },
      )
    }
    const domain = await getDomainSummary(domainId)
    if (domain == null) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Domain not found' } },
        { status: 404 },
      )
    }
    return handler(request, domain)
  })
}

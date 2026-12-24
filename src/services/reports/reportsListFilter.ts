import { getAllowedDomainIds } from '@/services/auth'
import type {
  GetReportsInDateRangeParams,
  LatestReportsFilter,
} from '@/types/reports'
import { resolveReportsDomainId } from './resolveReportsDomainId'

/**
 * The reports list's filters with the caller's domains and the named domain
 * resolved, or null when they can match nothing.
 */
export async function reportsListFilter({
  from,
  to,
  org,
  domain,
  domainId: requestedId,
  search,
}: Omit<
  GetReportsInDateRangeParams,
  'page' | 'pageSize'
>): Promise<LatestReportsFilter | null> {
  const allowedIds = await getAllowedDomainIds()
  if (allowedIds !== null && allowedIds.length === 0) return null

  const domainId = await resolveReportsDomainId(requestedId, domain)
  if (domainId === null) return null

  return { allowedIds, from, to, org, domainId, search }
}

import { getDb, normalizedEvents, rawReports } from '@/lib/db'
import { getAllowedDomainIds } from '@/services/auth'
import type {
  GetReportsInDateRangeParams,
  PaginatedReports,
} from '@/types/reports'
import { and, eq } from 'drizzle-orm'
import { countDistinctReports } from './countDistinctReports'
import { latestReportsConditions } from './latestReportsConditions'
import { attachDmarcOutcome } from './mappers/attachDmarcOutcome'
import { attachRelatedDomains } from './mappers/attachRelatedDomains'
import { needsEventsJoin } from './needsEventsJoin'
import { reportListSelection } from './reportListSelection'
import { reportsListOrderBy } from './reportsListOrderBy'
import { resolveReportsDomainId } from './resolveReportsDomainId'

/**
 * Returns one page of the reports list, under a date range when given, with the total
 * counted over the same conditions (list view: no rawXml).
 */
export async function getReportsInDateRange({
  page,
  pageSize,
  from,
  to,
  org,
  domain,
  domainId: requestedId,
  ...listQuery
}: GetReportsInDateRangeParams): Promise<PaginatedReports> {
  const empty = { items: [], total: 0, page, pageSize }

  const allowedIds = await getAllowedDomainIds()
  if (allowedIds !== null && allowedIds.length === 0) return empty

  const domainId = await resolveReportsDomainId(requestedId, domain)
  if (domainId === null) return empty

  const db = getDb()
  const countQuery = db.select({ count: countDistinctReports }).from(rawReports)
  const itemsQuery = db.selectDistinct(reportListSelection).from(rawReports)

  const filter = {
    allowedIds,
    from,
    to,
    org,
    domainId,
    search: listQuery.search,
  }
  if (needsEventsJoin(filter)) {
    const on = eq(rawReports.id, normalizedEvents.rawReportId)
    countQuery.innerJoin(normalizedEvents, on)
    itemsQuery.innerJoin(normalizedEvents, on)
  }

  const conditions = latestReportsConditions(filter)
  if (conditions.length > 0) {
    countQuery.where(and(...conditions))
    itemsQuery.where(and(...conditions))
  }

  const [countResult] = await countQuery
  const items = await itemsQuery
    .orderBy(...reportsListOrderBy(listQuery))
    .limit(pageSize)
    .offset((page - 1) * pageSize)

  return {
    items: await attachDmarcOutcome(await attachRelatedDomains(items)),
    total: countResult?.count ?? 0,
    page,
    pageSize,
  }
}

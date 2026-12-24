import { getDb, normalizedEvents, rawReports } from '@/lib/db'
import { getAllowedDomainIds } from '@/services/auth'
import type { ReportRow, ReportsListQuery } from '@/types/reports'
import { and, eq, inArray } from 'drizzle-orm'
import { attachDmarcOutcome } from './mappers/attachDmarcOutcome'
import { attachRelatedDomains } from './mappers/attachRelatedDomains'
import { reportsListOrderBy } from './reportsListOrderBy'
import { reportsSearchCondition } from './reportsSearchCondition'

/**
 * Returns raw reports that contain events for the given domain, or none when
 * the caller may not see that domain.
 */
export async function getReportsByDomainId(
  domainId: number,
  org?: string,
  listQuery: ReportsListQuery = {},
): Promise<ReportRow[]> {
  const allowedIds = await getAllowedDomainIds()
  if (allowedIds !== null && !allowedIds.includes(domainId)) return []

  const db = getDb()
  const eventRows = await db
    .selectDistinct({ rawReportId: normalizedEvents.rawReportId })
    .from(normalizedEvents)
    .where(eq(normalizedEvents.domainId, domainId))
  const ids = eventRows.map((r) => r.rawReportId)
  if (ids.length === 0) return []

  const whereClause = and(
    inArray(rawReports.id, ids),
    org ? eq(rawReports.orgName, org) : undefined,
    reportsSearchCondition(listQuery.search),
  )

  let rows = await db
    .select({
      id: rawReports.id,
      reportId: rawReports.reportId,
      orgName: rawReports.orgName,
      beginDate: rawReports.beginDate,
      endDate: rawReports.endDate,
      sourceEmail: rawReports.sourceEmail,
      ingestedAt: rawReports.ingestedAt,
    })
    .from(rawReports)
    .where(whereClause)
    .orderBy(...reportsListOrderBy(listQuery))

  rows = await attachRelatedDomains(rows)
  return attachDmarcOutcome(rows)
}

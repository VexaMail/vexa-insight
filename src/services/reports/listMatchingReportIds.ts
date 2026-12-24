import { getDb, normalizedEvents, rawReports } from '@/lib/db'
import type { GetReportsInDateRangeParams } from '@/types/reports'
import { and, eq } from 'drizzle-orm'
import { latestReportsConditions } from './latestReportsConditions'
import { needsEventsJoin } from './needsEventsJoin'
import { reportsListFilter } from './reportsListFilter'
import { reportsListOrderBy } from './reportsListOrderBy'

/** The ids of every report the filters match, in the order of the list. */
export async function listMatchingReportIds(
  params: Omit<GetReportsInDateRangeParams, 'page' | 'pageSize'>,
): Promise<number[]> {
  const filter = await reportsListFilter(params)
  if (filter === null) return []

  const query = getDb().selectDistinct({ id: rawReports.id }).from(rawReports)
  if (needsEventsJoin(filter)) {
    query.innerJoin(
      normalizedEvents,
      eq(rawReports.id, normalizedEvents.rawReportId),
    )
  }
  const rows = await query
    .where(and(...latestReportsConditions(filter)))
    .orderBy(...reportsListOrderBy(params))
  return rows.map((row) => row.id)
}

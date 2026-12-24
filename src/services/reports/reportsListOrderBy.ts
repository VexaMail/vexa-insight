import { rawReports } from '@/lib/db'
import type { ReportsListQuery } from '@/types/reports'
import type { SQL } from 'drizzle-orm'
import { asc, desc, sql } from 'drizzle-orm'

/**
 * Order of the reports list. Every variant ends on the report's row id, so
 * tied reports keep their place and none appears on two pages.
 */
export function reportsListOrderBy({ sort, dir }: ReportsListQuery): SQL[] {
  const direction = dir === 'asc' ? asc : desc
  const tiebreak = direction(rawReports.id)
  switch (sort) {
    case 'reportId':
      return [direction(sql`${rawReports.reportId} collate nocase`), tiebreak]
    case 'orgName':
      return [direction(sql`${rawReports.orgName} collate nocase`), tiebreak]
    case 'beginDate':
      return [direction(rawReports.beginDate), tiebreak]
    case undefined:
      return [desc(rawReports.ingestedAt), desc(rawReports.id)]
  }
}

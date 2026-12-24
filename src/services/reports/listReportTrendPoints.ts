import { REPORT_TREND_LOOKBACK_DAYS } from '@/constants/reports'
import { getDb, normalizedEvents, rawReports } from '@/lib/db'
import type { ReportRow, ReportTrendPoint } from '@/types/reports'
import { DAY_SECONDS } from '@/utils/dates'
import { and, asc, between, eq, inArray } from 'drizzle-orm'
import { reportAlignmentSelection } from './reportAlignmentSelection'

/**
 * Totals of the reports the receivers of these rows sent about `domainIds`,
 * from the lookback before the oldest row to the newest one, oldest first.
 */
export async function listReportTrendPoints(
  reports: readonly ReportRow[],
  domainIds: number[],
): Promise<ReportTrendPoint[]> {
  if (domainIds.length === 0) return []
  const begins = reports.map((report) => report.beginDate)
  return getDb()
    .select({
      id: rawReports.id,
      beginDate: rawReports.beginDate,
      orgName: rawReports.orgName,
      domainId: normalizedEvents.domainId,
      totalMessages: reportAlignmentSelection.totalMessages,
      dmarcPassCount: reportAlignmentSelection.dmarcPassCount,
    })
    .from(normalizedEvents)
    .innerJoin(rawReports, eq(rawReports.id, normalizedEvents.rawReportId))
    .where(
      and(
        inArray(normalizedEvents.domainId, domainIds),
        between(
          normalizedEvents.reportBeginDate,
          Math.min(...begins) - REPORT_TREND_LOOKBACK_DAYS * DAY_SECONDS,
          Math.max(...begins),
        ),
        inArray(rawReports.orgName, [
          ...new Set(reports.map((report) => report.orgName)),
        ]),
      ),
    )
    .groupBy(rawReports.id, normalizedEvents.domainId)
    .orderBy(asc(rawReports.beginDate), asc(rawReports.id))
}

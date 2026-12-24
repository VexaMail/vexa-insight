import { REPORT_HISTORY_LENGTH } from '@/constants/reports'
import type { ReportRow, ReportTrendPoint } from '@/types/reports'
import { percentOf } from './percentOf'

/**
 * DMARC pass rates of the latest reports the same receiver sent about the
 * same domain, up to and including this one. `points` come oldest first.
 */
export function reportPassRateTrend(
  report: ReportRow,
  domainId: number | undefined,
  points: readonly ReportTrendPoint[],
): number[] {
  return points
    .filter(
      (point) =>
        point.orgName === report.orgName &&
        point.domainId === domainId &&
        point.totalMessages > 0 &&
        (point.beginDate < report.beginDate ||
          (point.beginDate === report.beginDate && point.id <= report.id)),
    )
    .slice(-REPORT_HISTORY_LENGTH)
    .map((point) => percentOf(point.dmarcPassCount, point.totalMessages))
}

import {
  REGULAR_REPORTER_MIN_REPORTS,
  REPORT_STALE_DAYS,
} from '@/constants/gaps'

/**
 * Days a receiver can stay quiet before it counts as silent, twice its usual
 * gap and never under the domain threshold. Null when it is not a regular
 * reporter, whose silence is not news.
 */
export function reporterSilenceThreshold(
  recentReportCount: number,
  typicalGapDays: number | null,
): number | null {
  if (typicalGapDays === null) return null
  if (recentReportCount < REGULAR_REPORTER_MIN_REPORTS) return null
  return Math.max(REPORT_STALE_DAYS, Math.ceil(2 * typicalGapDays))
}

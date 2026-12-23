import { MAX_REPORT_CLOCK_SKEW_SECONDS } from './maxReportClockSkewSeconds'
import { MAX_REPORT_SPAN_SECONDS } from './maxReportSpanSeconds'

/** Whether both dates (epoch seconds) form a real, already elapsed period. */
export function isPlausibleReportPeriod(begin: number, end: number): boolean {
  return (
    Number.isSafeInteger(begin) &&
    Number.isSafeInteger(end) &&
    begin >= 0 &&
    begin <= end &&
    end - begin <= MAX_REPORT_SPAN_SECONDS &&
    end <= Date.now() / 1000 + MAX_REPORT_CLOCK_SKEW_SECONDS
  )
}

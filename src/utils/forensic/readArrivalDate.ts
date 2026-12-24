import { MAX_REPORT_CLOCK_SKEW_SECONDS } from '@/utils/dmarc'

/**
 * Arrival time in Unix seconds: the feedback's `Arrival-Date`, else the
 * reported message's `Date`, else the time of parsing. A date before 1970 or
 * in the future is skipped: the report list and retention go by this value.
 */
export function readArrivalDate(
  arrivalDate: string | null,
  messageDate: string | null,
  now: number,
): number {
  const nowSeconds = Math.floor(now / 1000)
  const latest = nowSeconds + MAX_REPORT_CLOCK_SKEW_SECONDS
  for (const candidate of [arrivalDate, messageDate]) {
    if (candidate === null) continue
    const ms = Date.parse(candidate.replace(/\s*\([^)]*\)\s*$/, ''))
    const seconds = Math.floor(ms / 1000)
    if (seconds >= 0 && seconds <= latest) return seconds
  }
  return nowSeconds
}

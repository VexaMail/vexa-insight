import type { DiagnosticsQueryWindow } from '@/types/diagnostics'
import { endOfUtcDayTimestamp, getFromDateFromDays } from '@/utils/dates'

/**
 * Explicit from/to win, the last day counted whole; otherwise the last `days`
 * UTC days up to now, as on the overview, unless `days` is the all-time
 * sentinel, which leaves both bounds open.
 */
export function resolveDiagnosticsQueryWindow(
  days: number,
  fromDate: Date | undefined,
  toDate: Date | undefined,
  now: Date = new Date(),
): DiagnosticsQueryWindow {
  if (fromDate || toDate || days >= 9999) {
    return {
      queryFromDate: fromDate,
      queryToDate: toDate && new Date(endOfUtcDayTimestamp(toDate) * 1000),
    }
  }
  return { queryFromDate: getFromDateFromDays(now, days), queryToDate: now }
}

import type { IpDateRange } from '@/types/filters'
import { endOfUtcDayTimestamp } from './endOfUtcDayTimestamp'
import { ipRangeFromTimestamp } from './ipRangeFromTimestamp'

/**
 * Turns the parsed `days`/`from`/`to` query into the range the IP pages pass
 * down. The last day counts whole, as it does on the dashboard.
 */
export function buildIpDateRange(
  days: number | undefined,
  fromDate: Date | undefined,
  toDate: Date | undefined,
  now: Date = new Date(),
): IpDateRange {
  const fromTs = ipRangeFromTimestamp(days, fromDate, now)

  return {
    fromDate,
    toDate,
    fromTs,
    toTs: toDate ? endOfUtcDayTimestamp(toDate) : undefined,
    hasDateFilter: fromTs != null || toDate != null,
  }
}

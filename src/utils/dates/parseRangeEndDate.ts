import { endOfUtcDayTimestamp } from './endOfUtcDayTimestamp'
import { parseLenientDate } from './parseLenientDate'

/**
 * The end of a date range from the query string. A bare date such as
 * `2026-10-07` names the whole UTC day, so it becomes that day's last second;
 * an explicit timestamp is kept as given.
 */
export function parseRangeEndDate(
  value: string | null | undefined,
): Date | undefined {
  const parsed = parseLenientDate(value)
  if (!parsed || !/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return parsed
  return new Date(endOfUtcDayTimestamp(parsed) * 1000)
}

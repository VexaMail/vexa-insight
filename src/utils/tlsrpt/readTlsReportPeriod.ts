import type { TlsReport } from '@/types/tlsrpt'
import { isPlausibleReportPeriod } from '@/utils/dmarc'
import { isJsonRecord } from './isJsonRecord'
import { parseRfc3339ToUnix } from './parseRfc3339ToUnix'
import { readJsonString } from './readJsonString'

/**
 * Reads the `date-range` of a TLS report as Unix seconds. Throws when a date is
 * missing or the period is not a real, already elapsed one: the report list and
 * the retention window both go by these dates.
 */
export function readTlsReportPeriod(
  dateRange: unknown,
): Pick<TlsReport, 'beginDate' | 'endDate'> {
  const range = isJsonRecord(dateRange) ? dateRange : {}
  const readDate = (field: string): number =>
    parseRfc3339ToUnix(readJsonString(range, field), field)
  const beginDate = readDate('start-datetime')
  const endDate = readDate('end-datetime')
  if (!isPlausibleReportPeriod(beginDate, endDate)) {
    throw new RangeError('Invalid TLS-RPT: invalid date range')
  }
  return { beginDate, endDate }
}

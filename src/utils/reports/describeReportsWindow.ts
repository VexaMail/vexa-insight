import { ALL_TIME_DAYS } from '@/constants/dashboard'
import { utcDayToLocalDate } from '@/utils/dates'
import { format } from 'date-fns'

/** "last 30 days" or "1 Oct 2026 – 15 Oct 2026": the UTC days a KPI covers. */
export function describeReportsWindow(
  days: number,
  fromDate: Date | undefined,
  toDate: Date | undefined,
): string {
  if (!fromDate && !toDate && days >= ALL_TIME_DAYS) return 'all time'
  if (!fromDate && !toDate) return `last ${String(days)} days`
  const from = fromDate
    ? format(utcDayToLocalDate(fromDate), 'd MMM yyyy')
    : 'the start'
  const to = toDate ? format(utcDayToLocalDate(toDate), 'd MMM yyyy') : 'today'
  return `${from} – ${to}`
}

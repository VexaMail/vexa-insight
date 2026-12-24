import { utcDayToLocalDate } from '@/utils/dates'
import type { DateRange } from 'react-day-picker'

/** The range the date picker shows for bounds the server read from the URL. */
export function pickedDayRange(
  from: Date | undefined,
  to: Date | undefined,
): DateRange {
  return {
    from: from && utcDayToLocalDate(from),
    to: to && utcDayToLocalDate(to),
  }
}

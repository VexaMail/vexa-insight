import { DAY_SECONDS } from './daySeconds'

/** The last second of the date's UTC day, as a Unix timestamp. */
export function endOfUtcDayTimestamp(date: Date): number {
  const day = Math.floor(date.getTime() / 1000 / DAY_SECONDS)
  return (day + 1) * DAY_SECONDS - 1
}

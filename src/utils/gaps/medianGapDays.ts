import { DAY_SECONDS } from '@/utils/dates'

/**
 * Median days between the days a receiver reported on, or null when it
 * reported on one day only and so has no rhythm to compare with. Several
 * reports on one day count as one.
 */
export function medianGapDays(ends: readonly number[]): number | null {
  const days = [
    ...new Set(ends.map((end) => Math.floor(end / DAY_SECONDS))),
  ].sort((a, b) => a - b)
  const gaps = days
    .slice(1)
    .map((day, i) => day - (days[i] ?? day))
    .sort((a, b) => a - b)
  const middle = Math.floor(gaps.length / 2)
  const upper = gaps[middle]
  if (upper === undefined) return null
  const lower = gaps.length % 2 === 0 ? (gaps[middle - 1] ?? upper) : upper
  return (lower + upper) / 2
}

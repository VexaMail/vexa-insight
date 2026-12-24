import type { ReportsWindowFilter } from '@/types/reports'
import { DAY_SECONDS } from '@/utils/dates'

/**
 * The equal number of whole UTC days that ends the day before this window
 * starts, as on the overview: reports count on the day their period ends, so a
 * window measured to the current time would drop the first of them. Null for an open-ended window, which has nothing before it to compare with.
 */
export function previousReportsWindow(
  filter: ReportsWindowFilter,
  nowMs: number,
): ReportsWindowFilter | null {
  if (!filter.from) return null
  const dayMs = DAY_SECONDS * 1000
  const fromDay = Math.floor(filter.from.getTime() / dayMs)
  const toDay = Math.floor((filter.to?.getTime() ?? nowMs) / dayMs)
  const lengthDays = Math.max(1, toDay - fromDay + 1)
  return {
    ...filter,
    from: new Date((fromDay - lengthDays) * dayMs),
    to: new Date(fromDay * dayMs - 1000),
  }
}

import type { ReportsWindowFilter } from '@/types/reports'

/**
 * The window of equal length that ends one second before this one starts;
 * null for an open-ended window, which has nothing before it to compare with.
 */
export function previousReportsWindow(
  filter: ReportsWindowFilter,
  nowMs: number,
): ReportsWindowFilter | null {
  if (!filter.from) return null
  const fromMs = filter.from.getTime()
  const lengthMs = Math.max(0, (filter.to?.getTime() ?? nowMs) - fromMs)
  return {
    ...filter,
    from: new Date(fromMs - lengthMs - 1000),
    to: new Date(fromMs - 1000),
  }
}

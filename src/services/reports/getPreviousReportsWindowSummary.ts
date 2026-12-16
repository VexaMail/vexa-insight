import type { ReportsWindowFilter, ReportsWindowSummary } from '@/types/reports'
import { previousReportsWindow } from '@/utils/reports'
import { getReportsWindowSummary } from './getReportsWindowSummary'

/** Totals of the window before the list's own; null without such a window. */
export async function getPreviousReportsWindowSummary(
  filter: ReportsWindowFilter,
): Promise<ReportsWindowSummary | null> {
  const previous = previousReportsWindow(filter, Date.now())
  return previous ? getReportsWindowSummary(previous) : null
}

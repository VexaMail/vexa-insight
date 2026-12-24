import { REPORTS_GROUP_KEYS } from '@/constants/reports'
import type { ReportsView } from '@/types/reports'

/** The `?view=` of the reports page; the list when absent or unknown. */
export function parseReportsView(value: unknown): ReportsView {
  return REPORTS_GROUP_KEYS.find((key) => key === value) ?? 'list'
}

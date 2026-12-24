import type { ReportsGroupKey } from '@/types/reports'

/** The groupings of the reports page, in tab order. */
export const REPORTS_GROUP_KEYS: readonly ReportsGroupKey[] = [
  'source',
  'result',
  'receiver',
  'host',
  'country',
]

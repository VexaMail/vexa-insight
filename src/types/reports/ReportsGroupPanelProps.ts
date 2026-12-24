import type { SearchParamsRecord } from '@/types/ips'
import type { ReportsGroupKey } from './ReportsGroupKey'
import type { ReportsGroupRow } from './ReportsGroupRow'

export type ReportsGroupPanelProps = {
  readonly group: ReportsGroupKey
  /** Every group of the window, most messages first. */
  readonly rows: readonly ReportsGroupRow[]
  readonly windowLabel: string
  readonly searchParams: SearchParamsRecord
}

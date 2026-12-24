import type { ReportsGroupItemProps } from './ReportsGroupItemProps'
import type { ReportsGroupKey } from './ReportsGroupKey'

export type ReportsGroupTableProps = {
  readonly group: ReportsGroupKey
  readonly items: readonly ReportsGroupItemProps[]
}

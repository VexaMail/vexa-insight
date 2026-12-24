import type { ReportsTableAction } from './ReportsTableAction'
import type { ReportsTableState } from './ReportsTableState'

export type UseReportsTableReturn = {
  state: ReportsTableState
  dispatch: React.Dispatch<ReportsTableAction>
  orgOptions: string[]
  domainOptions: string[]
  updateUrlParams: (key: string, value: string) => void
  /** Whether a date range limits the list. */
  isDated: boolean
}

import type {
  PaginatedReports,
  ReportsTableAction,
  ReportsTableState,
} from '@/types/reports'
import type { Dispatch } from 'react'

export type ReportsTableResultsProps = {
  readonly data: PaginatedReports
  readonly state: ReportsTableState
  readonly dispatch: Dispatch<ReportsTableAction>
  readonly domainName?: string | undefined
}

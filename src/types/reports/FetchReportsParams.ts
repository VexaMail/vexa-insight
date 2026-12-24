import type { SortDir } from './SortDir'
import type { SortKey } from './SortKey'

/** Query inputs for one page of GET /api/v1/reports. */
export type FetchReportsParams = {
  page: number
  pageSize: number
  /** Already-encoded date filter query string. */
  dateFilterParams: string
  org: string
  domain: string
  search: string
  sortKey: SortKey
  sortDir: SortDir
  domainId: number | undefined
}

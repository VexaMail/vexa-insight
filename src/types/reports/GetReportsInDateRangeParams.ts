import type { ReportsListQuery } from './ReportsListQuery'

/** Paging and filters of the date-filtered reports list. */
export type GetReportsInDateRangeParams = ReportsListQuery & {
  page: number
  pageSize: number
  from?: Date | undefined
  to?: Date | undefined
  org?: string | undefined
  domain?: string | undefined
  domainId?: number | undefined
}

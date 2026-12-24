import type { FetchReportsParams, ReportsTableState } from '@/types/reports'
import { useMemo } from 'react'

/** The memoised query for the current page, filters, order and date range. */
export function useReportsFetchParams(
  state: ReportsTableState,
  dateFilterParams: string,
  domainId: number | undefined,
): FetchReportsParams {
  const { page, pageSize, filterOrg, filterDomain, search, sortKey, sortDir } =
    state

  return useMemo<FetchReportsParams>(
    () => ({
      page,
      pageSize,
      dateFilterParams,
      org: filterOrg,
      domain: filterDomain,
      domainId,
      search,
      sortKey,
      sortDir,
    }),
    [
      page,
      pageSize,
      dateFilterParams,
      filterOrg,
      filterDomain,
      domainId,
      search,
      sortKey,
      sortDir,
    ],
  )
}

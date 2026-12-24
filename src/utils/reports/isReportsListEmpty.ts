import type { ReportsTableState } from '@/types/reports'

/**
 * Whether there is nothing to list and no filter of the table to blame. While
 * loading it is not known yet, so clearing a filter never drops the toolbar.
 */
export function isReportsListEmpty(state: ReportsTableState): boolean {
  const { data, loading, search, filterOrg, filterDomain } = state
  const isFiltered = `${search}${filterOrg}${filterDomain}` !== ''
  return data?.items.length === 0 && !loading && !isFiltered
}

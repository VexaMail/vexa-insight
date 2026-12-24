import type { ReportsTableState } from '@/types/reports'

/**
 * The state after a list filter changes: page one again, and loading from this
 * moment, so an empty page is not mistaken for an empty list meanwhile.
 */
export function withReportsFilter(
  state: ReportsTableState,
  key: 'search' | 'filterOrg' | 'filterDomain',
  value: string,
): ReportsTableState {
  if (state[key] === value) return state
  return { ...state, [key]: value, page: 1, loading: true }
}

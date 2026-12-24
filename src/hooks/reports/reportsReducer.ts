import type { ReportsTableAction, ReportsTableState } from '@/types/reports'
import { toggledSortDir, withReportsFilter } from '@/utils/reports'

export function reducer(
  state: ReportsTableState,
  action: ReportsTableAction,
): ReportsTableState {
  switch (action.type) {
    case 'SET_SEARCH':
      return withReportsFilter(state, 'search', action.payload)
    case 'SET_FILTER_ORG':
      return withReportsFilter(state, 'filterOrg', action.payload)
    case 'SET_FILTER_DOMAIN':
      return withReportsFilter(state, 'filterDomain', action.payload)
    case 'SET_PAGE':
      return { ...state, page: action.payload }
    case 'SET_PAGE_SIZE':
      return { ...state, pageSize: action.payload, page: 1 }
    case 'SET_SORT':
      return {
        ...state,
        sortKey: action.payload.key,
        sortDir: toggledSortDir(state, action.payload.key),
        page: 1,
      }
    case 'FETCH_START':
      return { ...state, loading: true }
    case 'FETCH_RESULT':
      return {
        ...state,
        data: action.payload,
        hasFailed: action.payload === null,
      }
    case 'FETCH_END':
      return { ...state, loading: false }
    default:
      return state
  }
}

import type { PaginatedReports } from './PaginatedReports'
import type { SortKey } from './SortKey'

export type ReportsTableAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_FILTER_ORG'; payload: string }
  | { type: 'SET_FILTER_DOMAIN'; payload: string }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_PAGE_SIZE'; payload: number }
  | { type: 'SET_SORT'; payload: { key: SortKey } }
  | { type: 'FETCH_START' }
  /** The loaded page, or null when the request failed. */
  | { type: 'FETCH_RESULT'; payload: PaginatedReports | null }
  | { type: 'FETCH_END' }

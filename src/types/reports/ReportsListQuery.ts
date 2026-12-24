import type { SortDir } from './SortDir'
import type { SortKey } from './SortKey'

/** Search text and order of the reports list; without a key, latest received first. */
export type ReportsListQuery = {
  readonly search?: string | undefined
  readonly sort?: SortKey | undefined
  readonly dir?: SortDir | undefined
}

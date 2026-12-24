import type { ReportsGroupTotals } from './ReportsGroupTotals'

/** One row of a grouped view of the reports window. */
export type ReportsGroupRow = ReportsGroupTotals & {
  readonly label: string
  /** Second line of the label, e.g. the hostname of an address. */
  readonly detail: string | null
}

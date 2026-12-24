import type { ReportsGroupRow } from './ReportsGroupRow'

export type ReportsGroupItemProps = {
  readonly row: ReportsGroupRow
  /** Percentage of the window's messages. */
  readonly share: number
  readonly href: string | null
}

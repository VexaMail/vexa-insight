import type { LucideIcon } from 'lucide-react'

/** How one grouping of the reports page is named and explained. */
export type ReportsGroupDefinition = {
  readonly label: string
  readonly title: string
  readonly description: string
  /** Heading of the first column. */
  readonly column: string
  readonly icon: LucideIcon
}

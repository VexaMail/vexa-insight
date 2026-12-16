import type { ReportsWindowSummary } from './ReportsWindowSummary'
import type { ReportsWindowTrends } from './ReportsWindowTrends'

export type ReportsKpiStripProps = {
  readonly summary: ReportsWindowSummary
  /** The window of equal length before this one; null when open-ended. */
  readonly previous: ReportsWindowSummary | null
  readonly trends: ReportsWindowTrends
  /** The window the figures cover, e.g. "last 30 days". */
  readonly windowLabel: string
}

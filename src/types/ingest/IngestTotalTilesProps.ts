import type { IngestActivityPoint } from './IngestActivityPoint'
import type { IngestWindowTotals } from './IngestWindowTotals'

export type IngestTotalTilesProps = {
  /** Daily ingest activity, oldest first. */
  readonly activity: readonly IngestActivityPoint[]
  /** Totals of the window before; null when it is not fully recorded. */
  readonly previousTotals: IngestWindowTotals | null
}

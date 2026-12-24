import type { IngestHealth } from './IngestHealth'
import type { IngestTotalTilesProps } from './IngestTotalTilesProps'

export type IngestKpiTilesProps = IngestTotalTilesProps & {
  readonly health: IngestHealth
}

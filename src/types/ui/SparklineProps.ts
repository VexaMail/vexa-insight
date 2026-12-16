import type { SparklineDomain } from './SparklineDomain'
import type { SparklineKind } from './SparklineKind'
import type { StatusTone } from './StatusTone'

export type SparklineProps = {
  /** Oldest first; one value per day or bucket. */
  readonly values: readonly number[]
  readonly kind?: SparklineKind
  /** Defaults to `zero`; use `fit` for rates that hover in a narrow band. */
  readonly domain?: SparklineDomain
  readonly tone?: StatusTone
  readonly className?: string
  /** Accessible summary; the chart is decorative without it. */
  readonly label?: string
}

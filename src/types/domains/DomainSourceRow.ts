import type { FailingTrafficKind } from '@/types/enforcement'
import type { DomainSource } from '@/types/reports'
import type { SourceVerdict } from '@/types/source-reviews'
import type { SourceAuthCounts } from './SourceAuthCounts'

/** One row of the domain sources table: volume, auth results and reading. */
export type DomainSourceRow = DomainSource & {
  readonly auth: SourceAuthCounts | null
  /** The operator's verdict on the source for this domain. */
  readonly verdict: SourceVerdict | null
  /** How the source's failing mail is read, as the readiness check does. */
  readonly kind: FailingTrafficKind
  /** DMARC-failing messages of the source. */
  readonly failing: number
}

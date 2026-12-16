import type { SpfDnsResolver } from './SpfDnsResolver'
import type { SpfEvaluationIdentity } from './SpfEvaluationIdentity'
import type { SpfEvaluationResult } from './SpfEvaluationResult'
import type { SpfEvaluationScope } from './SpfEvaluationScope'
import type { SpfEvaluationStep } from './SpfEvaluationStep'

/** Mutable bookkeeping shared by every record one evaluation reaches. */
export type SpfEvaluationState = {
  readonly identity: SpfEvaluationIdentity
  readonly resolver: SpfDnsResolver
  /** check_host(), passed in so include and redirect can recurse without an import cycle. */
  readonly checkHost: (
    scope: SpfEvaluationScope,
    state: SpfEvaluationState,
  ) => Promise<SpfEvaluationResult>
  /** Epoch ms after which no further DNS query is sent. */
  readonly deadline: number
  lookups: number
  readonly voidLookups: string[]
  readonly steps: SpfEvaluationStep[]
}

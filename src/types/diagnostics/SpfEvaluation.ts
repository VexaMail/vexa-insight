import type { SpfEvaluationIdentity } from './SpfEvaluationIdentity'
import type { SpfEvaluationResult } from './SpfEvaluationResult'
import type { SpfEvaluationStep } from './SpfEvaluationStep'

/**
 * The actual SPF result for one sender identity, with the lookups this
 * evaluation path spent. Distinct from the static lookup count of the record
 * tree, which is an upper bound over every path.
 */
export type SpfEvaluation = {
  readonly result: SpfEvaluationResult
  /** Why a permerror or temperror was returned; null otherwise. */
  readonly reason: string | null
  readonly domain: string
  readonly identity: SpfEvaluationIdentity
  readonly lookupCount: number
  readonly lookupLimit: number
  /** Names that answered with no records or NXDOMAIN, counted against the void limit. */
  readonly voidLookups: readonly string[]
  readonly voidLookupLimit: number
  readonly steps: readonly SpfEvaluationStep[]
}

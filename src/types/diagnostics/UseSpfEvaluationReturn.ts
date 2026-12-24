import type { SpfEvaluation } from './SpfEvaluation'
import type { SpfEvaluationInput } from './SpfEvaluationInput'

export type UseSpfEvaluationReturn = {
  readonly evaluation: SpfEvaluation | null
  readonly error: string | null
  readonly pending: boolean
  /** Evaluates the domain's live SPF record for one sender. */
  readonly run: (input: SpfEvaluationInput) => void
}

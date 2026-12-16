import type { SpfEvaluationResult } from './SpfEvaluationResult'

/** check_host()'s result, with the reason when it aborted. */
export type SpfCheckOutcome = {
  readonly result: SpfEvaluationResult
  readonly reason: string | null
}

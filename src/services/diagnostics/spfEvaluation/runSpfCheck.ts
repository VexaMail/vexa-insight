import type {
  SpfCheckOutcome,
  SpfEvaluationScope,
  SpfEvaluationState,
} from '@/types/diagnostics'
import { SpfAbort } from './SpfAbort'

/** Runs check_host() and turns an abort into its result and reason. */
export async function runSpfCheck(
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<SpfCheckOutcome> {
  try {
    return { result: await state.checkHost(scope, state), reason: null }
  } catch (error) {
    if (!(error instanceof SpfAbort)) throw error
    return { result: error.result, reason: error.message }
  }
}

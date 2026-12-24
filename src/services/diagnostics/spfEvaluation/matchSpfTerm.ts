import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { SPF_MECHANISM_MATCHERS } from './spfMechanismMatchers'

/**
 * Whether one mechanism matches, recorded as a step. The step is added first,
 * so the terms inside an include follow it, and a term that aborts the
 * evaluation stays in the list without a verdict.
 */
export async function matchSpfTerm(
  term: SpfMechanismTerm,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const step = { domain: scope.domain, depth: scope.depth, term: term.raw }
  const index = state.steps.push({ ...step, matched: null }) - 1
  const matched = await SPF_MECHANISM_MATCHERS[term.name](term, scope, state)
  state.steps[index] = { ...step, matched }
  return matched
}

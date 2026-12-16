import type {
  SpfEvaluationResult,
  SpfEvaluationScope,
  SpfEvaluationState,
} from '@/types/diagnostics'
import { countSpfLookup } from './countSpfLookup'
import { resolveSpfTarget } from './resolveSpfTarget'
import { SpfAbort } from './SpfAbort'

/**
 * `redirect=`, reached when no mechanism matched: the result is the target's
 * own, and a target without SPF is a permerror (RFC 7208 6.1).
 */
export async function evaluateSpfRedirect(
  spec: string,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<SpfEvaluationResult> {
  const term = `redirect=${spec}`
  const target = await resolveSpfTarget(spec, scope, state)
  countSpfLookup(term, state)
  state.steps.push({
    domain: scope.domain,
    depth: scope.depth,
    term,
    matched: true,
  })
  const result = await state.checkHost(
    { domain: target, depth: scope.depth + 1 },
    state,
  )
  if (result === 'none') {
    throw new SpfAbort('permerror', `${term}: ${target} has no SPF record`)
  }
  return result
}

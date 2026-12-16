import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { countSpfLookup } from './countSpfLookup'
import { resolveSpfTarget } from './resolveSpfTarget'
import { SpfAbort } from './SpfAbort'

/**
 * `include`: matches when the target's own check passes. Its fail, softfail
 * and neutral do not match; a target without SPF is a permerror (RFC 7208 5.2).
 */
export async function matchSpfInclude(
  term: SpfMechanismTerm,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const target = await resolveSpfTarget(term.value, scope, state)
  countSpfLookup(term.raw, state)
  const result = await state.checkHost(
    { domain: target, depth: scope.depth + 1 },
    state,
  )
  if (result === 'none') {
    throw new SpfAbort('permerror', `${term.raw}: ${target} has no SPF record`)
  }
  return result === 'pass'
}

import type {
  SpfEvaluationScope,
  SpfEvaluationState,
} from '@/types/diagnostics'
import { expandSpfMacros } from './expandSpfMacros'
import { isValidSpfDomain } from './isValidSpfDomain'
import { resolveSpfValidatedName } from './resolveSpfValidatedName'
import { SpfAbort } from './SpfAbort'
import { truncateSpfDomain } from './truncateSpfDomain'

/** The domain a term queries: its macro-expanded domain-spec, or the current domain. */
export async function resolveSpfTarget(
  spec: string | null,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<string> {
  if (spec === null) return scope.domain
  const validatedName = /%\{p/i.test(spec)
    ? await resolveSpfValidatedName(scope.domain, state)
    : 'unknown'
  const target = truncateSpfDomain(
    expandSpfMacros(spec, {
      identity: state.identity,
      domain: scope.domain,
      validatedName,
    }),
  ).toLowerCase()
  if (!isValidSpfDomain(target)) {
    throw new SpfAbort('permerror', `${spec} is not a valid domain: ${target}`)
  }
  return target
}

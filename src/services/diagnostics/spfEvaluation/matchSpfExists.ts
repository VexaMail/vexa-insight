import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { countSpfLookup } from './countSpfLookup'
import { queryCountedSpfDns } from './queryCountedSpfDns'
import { resolveSpfTarget } from './resolveSpfTarget'

/** `exists`: the target has any A record, whatever the client's family. */
export async function matchSpfExists(
  term: SpfMechanismTerm,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const target = await resolveSpfTarget(term.value, scope, state)
  countSpfLookup(term.raw, state)
  const records = await queryCountedSpfDns<string>(target, 'A', state)
  return records.length > 0
}

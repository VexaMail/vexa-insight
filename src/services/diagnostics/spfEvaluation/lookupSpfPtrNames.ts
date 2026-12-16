import type { SpfEvaluationState } from '@/types/diagnostics'
import { buildReverseDnsName } from '@/utils/ips'
import { countSpfVoidLookup } from './countSpfVoidLookup'
import { querySpfDns } from './querySpfDns'

/** The client's PTR answer, for `ptr` and `%{p}`; a void one counts against the void limit. */
export async function lookupSpfPtrNames(
  state: SpfEvaluationState,
): Promise<Awaited<ReturnType<typeof querySpfDns<string>>>> {
  const reverse = buildReverseDnsName(state.identity.ip) ?? ''
  const answer = await querySpfDns<string>(reverse, 'PTR', state)
  if (answer.status === 'void') {
    countSpfVoidLookup(`PTR of ${state.identity.ip}`, state)
  }
  return answer
}

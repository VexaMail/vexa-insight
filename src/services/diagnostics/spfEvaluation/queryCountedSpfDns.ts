import type { SpfEvaluationState } from '@/types/diagnostics'
import { countSpfVoidLookup } from './countSpfVoidLookup'
import { querySpfDns } from './querySpfDns'
import { requireSpfDnsRecords } from './requireSpfDnsRecords'

/** A query a term makes: a void answer counts against the void limit. */
export async function queryCountedSpfDns<T>(
  name: string,
  rrtype: 'A' | 'AAAA' | 'MX' | 'PTR' | 'TXT',
  state: SpfEvaluationState,
): Promise<readonly T[]> {
  const answer = await querySpfDns<T>(name, rrtype, state)
  if (answer.status === 'void') countSpfVoidLookup(name, state)
  return requireSpfDnsRecords(answer, name)
}

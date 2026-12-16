import type { SpfEvaluationState } from '@/types/diagnostics'
import { isPublicDnsName } from '../isPublicDnsName'
import { countSpfVoidLookup } from './countSpfVoidLookup'
import { matchesSpfCidr } from './matchesSpfCidr'
import { querySpfDns } from './querySpfDns'
import { spfAddressRrtype } from './spfAddressRrtype'
import { SPF_RECORD_NAME_LIMIT } from './spfRecordNameLimit'
import { stripSpfTrailingDot } from './stripSpfTrailingDot'

/**
 * The PTR names of the client that resolve back to it, checking at most ten
 * (RFC 7208 5.5). Lookup errors drop a name rather than fail the check, and
 * a name that is not public is skipped without a query.
 */
export async function confirmSpfPtrNames(
  names: readonly string[],
  state: SpfEvaluationState,
): Promise<string[]> {
  const { ip } = state.identity
  const confirmed: string[] = []
  for (const name of names
    .slice(0, SPF_RECORD_NAME_LIMIT)
    .map(stripSpfTrailingDot)) {
    if (!isPublicDnsName(name)) continue
    const answer = await querySpfDns<string>(name, spfAddressRrtype(ip), state)
    if (answer.status === 'void') countSpfVoidLookup(name, state)
    const addresses = answer.status === 'ok' ? answer.records : []
    const full = spfAddressRrtype(ip) === 'A' ? 32 : 128
    if (addresses.some((address) => matchesSpfCidr(ip, address, full))) {
      confirmed.push(name)
    }
  }
  return confirmed
}

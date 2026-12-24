import type { Resolver } from 'node:dns/promises'
import type { PublicCheck } from '../../types/public-check/PublicCheck'
import { buildInheritedPublicDmarcCheck } from './buildInheritedPublicDmarcCheck'
import { resolvePublicTxt } from './resolvePublicTxt'
import { unknownPublicCheck } from './unknownPublicCheck'
import { walkDmarcTree } from './walkDmarcTree'

export async function discoverInheritedPublicDmarc(
  resolver: Resolver,
  domain: string,
): Promise<PublicCheck> {
  const { failed, candidate } = await walkDmarcTree(domain, async (name) =>
    resolvePublicTxt(resolver, name),
  )
  if (failed) return unknownPublicCheck('DMARC')
  if (candidate)
    return buildInheritedPublicDmarcCheck(candidate.record, candidate.source)
  return {
    name: 'DMARC',
    status: 'attention',
    points: 0,
    summary: 'No DMARC policy found in the DNS tree walk.',
    recommendation:
      'Confirm the domain’s mail use before publishing a monitoring policy. No direct or inherited record was discovered within the eight-query bound.',
    records: [],
  }
}

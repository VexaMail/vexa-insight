import type { PublicCheck } from '@/types/public-check'
import type { Resolver } from 'node:dns/promises'
import { describePublicPtrName } from './describePublicPtrName'
import { judgePublicReverseDns } from './judgePublicReverseDns'
import { MAX_PUBLIC_PTR_NAMES } from './maxPublicPtrNames'
import { resolvePublicPtrName } from './resolvePublicPtrName'
import { resolvePublicPtrNames } from './resolvePublicPtrNames'

/** The names of an address and whether one of them leads back to it. */
export async function buildPublicReverseDnsCheck(
  resolver: Resolver,
  address: string,
): Promise<PublicCheck> {
  const names = await resolvePublicPtrNames(resolver, address)
  if (names === null) {
    return {
      name: 'Reverse DNS',
      status: 'unknown',
      dnsUnavailable: true,
      summary: `DNS did not say whether ${address} has a name.`,
      recommendation: 'Try again in a few minutes.',
      records: [],
    }
  }
  const tried = await Promise.all(
    names
      .slice(0, MAX_PUBLIC_PTR_NAMES)
      .map(async (name) => resolvePublicPtrName(resolver, name, address)),
  )
  return {
    name: 'Reverse DNS',
    ...judgePublicReverseDns(address, tried, names.length - tried.length),
    records: tried.map(describePublicPtrName),
  }
}

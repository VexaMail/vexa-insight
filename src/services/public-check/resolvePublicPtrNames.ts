import type { Resolver } from 'node:dns/promises'
import { publicDnsFailure } from './publicDnsFailure'

/** The PTR names of an address, sorted; null when DNS did not answer. */
export async function resolvePublicPtrNames(
  resolver: Resolver,
  address: string,
): Promise<string[] | null> {
  try {
    const names = await resolver.reverse(address)
    return [...new Set(names.map((name) => name.toLowerCase()))].toSorted()
  } catch (error) {
    return publicDnsFailure(error)
  }
}

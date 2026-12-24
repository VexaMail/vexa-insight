import type { PublicPtrName } from '@/types/public-check'
import type { Resolver } from 'node:dns/promises'
import { isIPv4 } from 'node:net'
import { isPublicDnsName } from '../diagnostics/isPublicDnsName'
import { publicDnsFailure } from './publicDnsFailure'

/**
 * Resolves a PTR name in the family of the address it came from. A name that
 * is not a public one, such as `localhost`, is not looked up: it has none.
 */
export async function resolvePublicPtrName(
  resolver: Resolver,
  name: string,
  address: string,
): Promise<PublicPtrName> {
  if (!isPublicDnsName(name)) return { name, addresses: [] }
  try {
    const addresses = isIPv4(address)
      ? await resolver.resolve4(name)
      : await resolver.resolve6(name)
    return { name, addresses }
  } catch (error) {
    return { name, addresses: publicDnsFailure(error) }
  }
}

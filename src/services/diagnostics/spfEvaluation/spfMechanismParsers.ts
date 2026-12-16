import type { SpfMechanismFields, SpfMechanismName } from '@/types/diagnostics'
import { parseSpfAddressTerm } from './parseSpfAddressTerm'
import { parseSpfAllTerm } from './parseSpfAllTerm'
import { parseSpfDomainTerm } from './parseSpfDomainTerm'
import { parseSpfIpTerm } from './parseSpfIpTerm'

/** The argument parser of each mechanism RFC 7208 defines. */
export const SPF_MECHANISM_PARSERS: Readonly<
  Record<
    SpfMechanismName,
    (name: SpfMechanismName, rest: string) => SpfMechanismFields
  >
> = {
  all: parseSpfAllTerm,
  include: parseSpfDomainTerm,
  a: parseSpfAddressTerm,
  mx: parseSpfAddressTerm,
  ptr: parseSpfDomainTerm,
  ip4: parseSpfIpTerm,
  ip6: parseSpfIpTerm,
  exists: parseSpfDomainTerm,
}

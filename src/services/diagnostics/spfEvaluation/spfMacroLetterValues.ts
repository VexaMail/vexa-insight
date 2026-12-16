import type { SpfMacroContext } from '@/types/diagnostics'
import { isIPv6 } from 'node:net'
import { spfMacroIpValue } from './spfMacroIpValue'
import { spfSenderDomain } from './spfSenderDomain'
import { spfSenderLocalPart } from './spfSenderLocalPart'

/**
 * What each macro letter allowed in a domain-spec expands to. `c`, `r` and
 * `t` are only valid in an `exp` explanation, which is never fetched here.
 */
export const SPF_MACRO_LETTER_VALUES: Readonly<
  Record<string, (context: SpfMacroContext) => string>
> = {
  s: ({ identity }) => identity.sender,
  l: ({ identity }) => spfSenderLocalPart(identity.sender),
  o: ({ identity }) => spfSenderDomain(identity.sender),
  d: ({ domain }) => domain,
  i: ({ identity }) => spfMacroIpValue(identity.ip),
  p: ({ validatedName }) => validatedName,
  v: ({ identity }) => (isIPv6(identity.ip) ? 'ip6' : 'in-addr'),
  h: ({ identity }) => identity.helo,
}

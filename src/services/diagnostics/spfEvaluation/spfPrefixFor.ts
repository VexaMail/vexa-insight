import type { SpfMechanismFields } from '@/types/diagnostics'
import { isIPv6 } from 'node:net'

/** The CIDR length of an `a` or `mx` mechanism that applies to the client's family. */
export function spfPrefixFor(ip: string, term: SpfMechanismFields): number {
  return isIPv6(ip) ? term.cidr6 : term.cidr4
}

import type {
  SpfEvaluationIdentity,
  SpfEvaluationInput,
} from '@/types/diagnostics'
import { normalizeSpfIp } from './normalizeSpfIp'
import { spfSenderDomain } from './spfSenderDomain'

/**
 * Fills in what the caller left out the way a receiver would: a missing
 * sender is the domain's postmaster, a missing local-part is `postmaster`
 * (RFC 7208 4.3), and a missing HELO name is the sender's domain.
 */
export function buildSpfEvaluationIdentity(
  domain: string,
  input: SpfEvaluationInput,
): SpfEvaluationIdentity {
  const given = input.sender ?? `@${domain}`
  const sender = given.startsWith('@') ? `postmaster${given}` : given
  return {
    ip: normalizeSpfIp(input.ip),
    sender,
    helo: input.helo ?? spfSenderDomain(sender),
  }
}

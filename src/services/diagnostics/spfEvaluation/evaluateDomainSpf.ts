import { isPrivateIp } from '@/services/security'
import type {
  SpfDnsResolver,
  SpfEvaluationInput,
  SpfEvaluationOutcome,
} from '@/types/diagnostics'
import { buildSpfEvaluationIdentity } from './buildSpfEvaluationIdentity'
import { evaluateSpf } from './evaluateSpf'
import { spfSenderDomain } from './spfSenderDomain'

/**
 * Evaluates SPF for a sender of a monitored domain or one of its subdomains,
 * from a public client address. Both bounds keep the check about the
 * operator's own mail rather than an open lookup service.
 */
export async function evaluateDomainSpf(
  domain: string,
  input: SpfEvaluationInput,
  resolver?: SpfDnsResolver,
): Promise<SpfEvaluationOutcome> {
  const normalized = domain.toLowerCase()
  const identity = buildSpfEvaluationIdentity(normalized, input)
  const senderDomain = spfSenderDomain(identity.sender)
  if (senderDomain !== normalized && !senderDomain.endsWith(`.${normalized}`)) {
    return {
      ok: false,
      message: `The sender must be at ${normalized} or one of its subdomains`,
    }
  }
  if (isPrivateIp(identity.ip)) {
    return {
      ok: false,
      message: 'Enter the public address the message was sent from',
    }
  }
  return { ok: true, evaluation: await evaluateSpf(identity, resolver) }
}

import type { DiagnosticsFinding, DnsDiagnostics } from '@/types/diagnostics'
import { mtaStsFindingBase } from './mtaStsFindingBase'

/** Senders skip MTA-STS because of what the policy address answers. */
export function buildUnusableMtaStsFileFinding(
  dns: DnsDiagnostics,
): DiagnosticsFinding {
  const { policyProblem } = dns.mtaSts
  const policyUrl = `https://mta-sts.${dns.domain}/.well-known/mta-sts.txt`
  const isServed = policyProblem !== null
  return {
    ...mtaStsFindingBase(dns),
    severity: 'high',
    state: isServed ? 'Policy file not usable' : 'Policy file unreachable',
    detail: isServed
      ? `Senders ignore the file at ${policyUrl}: ${policyProblem}.`
      : `The TXT record exists but ${policyUrl} did not answer with a policy.`,
    recommendation: `Serve the policy over HTTPS at ${policyUrl} with a valid certificate and without redirects, then change the id.`,
    fix: null,
    tileValue: 'No policy',
    tileHint: isServed ? 'File is not a policy' : 'TXT found, file missing',
  }
}

import type { DiagnosticsFinding, DnsDiagnostics } from '@/types/diagnostics'
import { mtaStsFindingBase } from './mtaStsFindingBase'

/** An applied policy that leaves out hosts the domain receives mail on. */
export function buildMtaStsMxMismatchFinding(
  dns: DnsDiagnostics,
  uncovered: readonly string[],
): DiagnosticsFinding {
  const enforced = dns.mtaSts.mode === 'enforce'
  const hosts = uncovered.join(', ')
  return {
    ...mtaStsFindingBase(dns),
    severity: enforced ? 'high' : 'medium',
    state: 'MX hosts missing from the policy',
    detail: enforced
      ? `Senders that support MTA-STS refuse to deliver to ${hosts}, which the policy does not list.`
      : `The policy does not list ${hosts}: under mode: enforce, senders would refuse to deliver there.`,
    recommendation:
      'Add an mx line for every current MX host to the policy file, then change the id.',
    fix: null,
    tileValue: 'MX not covered',
    tileHint: `${String(uncovered.length)} MX not in policy`,
  }
}

import type { DiagnosticsFinding, DnsDiagnostics } from '@/types/diagnostics'
import { spfLookupHint } from './spfLookupHint'

/** The verdict on a record that ends in `+all`: every sender passes. */
export function buildOpenSpfFinding(
  dns: DnsDiagnostics,
): Pick<
  DiagnosticsFinding,
  'severity' | 'state' | 'detail' | 'recommendation' | 'tileValue' | 'tileHint'
> {
  return {
    severity: 'high',
    state: 'Authorizes every sender',
    detail:
      dns.spfWarning ?? 'The record passes SPF for every sending address.',
    recommendation:
      'List the services that send as this domain and end the record in ~all or -all.',
    tileValue: 'Open to all',
    tileHint: spfLookupHint(dns),
  }
}

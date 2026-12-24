import type { DnsDiagnostics } from '@/types/diagnostics'

/**
 * True when a failed lookup could have changed the outcome of a run. A DKIM
 * selector that does not answer changes nothing once another one holds a valid
 * key, so a retired selector with a broken delegation does not block the run.
 */
export function isDiagnosticsRunIncomplete(
  dns: Pick<DnsDiagnostics, 'dkim' | 'domain'>,
  failedHosts: readonly string[],
): boolean {
  const dkimIsProven = dns.dkim.some((record) => record.valid)
  return failedHosts.some(
    (host) => !(dkimIsProven && host.endsWith(`._domainkey.${dns.domain}`)),
  )
}

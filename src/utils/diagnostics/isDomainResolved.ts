import type { DnsDiagnostics } from '@/types/diagnostics'

/**
 * Whether a run found the domain in DNS. A subdomain usually has no NS records
 * of its own, so any address, mail or text record counts too.
 */
export function isDomainResolved(dns: DnsDiagnostics): boolean {
  return [dns.nsRecords, dns.aRecords, dns.mx, dns.txtRecords].some(
    (records) => records.length > 0,
  )
}

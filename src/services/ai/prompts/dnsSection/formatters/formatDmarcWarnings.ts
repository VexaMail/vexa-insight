import type { DiagnosticsDnsSummary } from '../../../contracts/DiagnosticsDnsSummary'

export function formatDmarcWarnings(dns: DiagnosticsDnsSummary): string {
  if (dns.dmarcWarnings.length === 0) return ''
  const label = dns.dmarcValid ? 'ignored tags' : 'validation errors'
  return `\n- DMARC ${label}: ${dns.dmarcWarnings.join('; ')}`
}

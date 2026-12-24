import type { DnsDiagnostics } from '@/types/diagnostics'

/**
 * The MX hosts of a domain that its MTA-STS policy does not list. A `*.`
 * pattern stands for exactly one label (RFC 8461 4.1).
 */
export function uncoveredMtaStsHosts(dns: DnsDiagnostics): string[] {
  const normalize = (host: string) => host.toLowerCase().replace(/\.$/, '')
  const patterns = new Set(dns.mtaSts.mxRecords.map(normalize))
  const hosts = new Set(dns.mx.map((record) => normalize(record.exchange)))
  return [...hosts].filter(
    (host) =>
      host !== '' &&
      !patterns.has(host) &&
      !patterns.has(host.replace(/^[^.]+/, '*')),
  )
}

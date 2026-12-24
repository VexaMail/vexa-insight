import dns from 'node:dns/promises'
import { DNS_TIMEOUT_MS } from './dnsTimeoutMs'
import { isDnsLookupFailure } from './isDnsLookupFailure'
import { markDnsLookupFailure } from './markDnsLookupFailure'
import { withDiagnosticsCache } from './withDiagnosticsCache'
import { withTimeout } from './withTimeout'

export async function resolveNsRecords(domain: string): Promise<string[]> {
  return withDiagnosticsCache(
    `ns:${domain}`,
    5 * 60 * 1000,
    async () => {
      try {
        return await withTimeout(dns.resolveNs(domain), DNS_TIMEOUT_MS)
      } catch (err) {
        if (isDnsLookupFailure(err)) markDnsLookupFailure(domain)
        return []
      }
    },
    (records) => records.length > 0,
  )
}

import dns from 'node:dns/promises'
import { DNS_TIMEOUT_MS } from './dnsTimeoutMs'
import { isDnsLookupFailure } from './isDnsLookupFailure'
import { markDnsLookupFailure } from './markDnsLookupFailure'
import { withDiagnosticsCache } from './withDiagnosticsCache'
import { withTimeout } from './withTimeout'

export async function resolveARecords(domain: string): Promise<string[]> {
  return withDiagnosticsCache(
    `a:${domain}`,
    5 * 60 * 1000,
    async () => {
      try {
        return await withTimeout(dns.resolve4(domain), DNS_TIMEOUT_MS)
      } catch (err) {
        if (isDnsLookupFailure(err)) markDnsLookupFailure(domain)
        return []
      }
    },
    (records) => records.length > 0,
  )
}

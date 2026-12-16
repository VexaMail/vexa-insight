import dns from 'node:dns/promises'
import { DNS_TIMEOUT_MS } from './dnsTimeoutMs'
import { isDnsTimeoutError } from './isDnsTimeoutError'
import { markDnsTimeout } from './markDnsTimeout'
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
        if (isDnsTimeoutError(err)) markDnsTimeout()
        return []
      }
    },
    (records) => records.length > 0,
  )
}

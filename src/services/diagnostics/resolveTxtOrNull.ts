import dns from 'node:dns/promises'
import { DNS_TIMEOUT_MS } from './dnsTimeoutMs'
import { isDnsLookupFailure } from './isDnsLookupFailure'
import { withTimeout } from './withTimeout'

/** The TXT records of a name, null when the lookup got no usable answer. */
export async function resolveTxtOrNull(
  hostname: string,
): Promise<string[][] | null> {
  try {
    return await withTimeout(dns.resolveTxt(hostname), DNS_TIMEOUT_MS)
  } catch (err) {
    return isDnsLookupFailure(err) ? null : []
  }
}

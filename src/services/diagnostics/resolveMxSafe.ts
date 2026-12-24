import type { MxRecord } from '@/types/diagnostics'
import dns from 'node:dns/promises'
import { DNS_TIMEOUT_MS } from './dnsTimeoutMs'
import { isDnsLookupFailure } from './isDnsLookupFailure'
import { markDnsLookupFailure } from './markDnsLookupFailure'
import { withTimeout } from './withTimeout'

export async function resolveMxSafe(hostname: string): Promise<MxRecord[]> {
  try {
    return await withTimeout(dns.resolveMx(hostname), DNS_TIMEOUT_MS)
  } catch (err) {
    if (isDnsLookupFailure(err)) markDnsLookupFailure(hostname)
    return []
  }
}

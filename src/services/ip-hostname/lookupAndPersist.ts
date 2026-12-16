import type { HostnameLookupResult } from './HostnameLookupResult'
import { persistRdnsCheck } from './persistRdnsCheck'
import { runRdnsCheck } from './runRdnsCheck'

/** Runs the reverse and forward DNS check of an address and stores it. */
export async function lookupAndPersist(
  ip: string,
  now: Date,
  timeoutMs: number,
): Promise<HostnameLookupResult> {
  const lookup = await runRdnsCheck(ip, timeoutMs)
  persistRdnsCheck({ ip, now, lookup })

  return {
    hostname: lookup.hostname,
    status: lookup.status,
    error: lookup.error,
    resolvedAt: now,
  }
}

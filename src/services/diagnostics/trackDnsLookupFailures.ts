import type {
  DnsLookupFailureState,
  DnsLookupTracked,
} from '@/types/diagnostics'
import { dnsLookupFailureScope } from './dnsLookupFailureScope'
import { markDnsLookupFailure } from './markDnsLookupFailure'

/**
 * Runs `run` in its own scope and lists the hostnames whose lookup failed in
 * it. Each failure also marks the enclosing scope, so an outer run sees it.
 */
export async function trackDnsLookupFailures<T>(
  run: () => Promise<T>,
): Promise<DnsLookupTracked<T>> {
  const state: DnsLookupFailureState = { failedHosts: new Set() }
  const value = await dnsLookupFailureScope.run(state, run)
  const failedHosts = [...state.failedHosts].sort()
  for (const hostname of failedHosts) markDnsLookupFailure(hostname)
  return { value, failedHosts }
}

import type { DnsTimeoutState, DnsTimeoutTracked } from '@/types/diagnostics'
import { dnsTimeoutScope } from './dnsTimeoutScope'
import { markDnsTimeout } from './markDnsTimeout'

/**
 * Runs `run` in its own timeout scope and says whether any lookup in it timed
 * out. A timeout also marks the enclosing scope, so an outer run sees it.
 */
export async function trackDnsTimeouts<T>(
  run: () => Promise<T>,
): Promise<DnsTimeoutTracked<T>> {
  const state: DnsTimeoutState = { timedOut: false }
  const value = await dnsTimeoutScope.run(state, run)
  if (state.timedOut) markDnsTimeout()
  return { value, timedOut: state.timedOut }
}

import { dnsTimeoutScope } from './dnsTimeoutScope'

/** Records a timed-out lookup on the enclosing run; a no-op outside one. */
export function markDnsTimeout(): void {
  const state = dnsTimeoutScope.getStore()
  if (state) state.timedOut = true
}

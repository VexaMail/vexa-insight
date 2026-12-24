import { dnsLookupFailureScope } from './dnsLookupFailureScope'

/** Records a failed lookup on the enclosing run; a no-op outside one. */
export function markDnsLookupFailure(hostname: string): void {
  dnsLookupFailureScope.getStore()?.failedHosts.add(hostname)
}

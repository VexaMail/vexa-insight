/** Hostnames whose DNS lookup got no usable answer in the current run. */
export type DnsLookupFailureState = {
  readonly failedHosts: Set<string>
}

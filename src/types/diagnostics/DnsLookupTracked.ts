/** A run's result and the hostnames whose lookup failed in it, sorted. */
export type DnsLookupTracked<T> = {
  readonly value: T
  readonly failedHosts: readonly string[]
}

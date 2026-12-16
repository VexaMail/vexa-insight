/** A run's result and whether any DNS lookup in it timed out. */
export type DnsTimeoutTracked<T> = {
  readonly value: T
  readonly timedOut: boolean
}

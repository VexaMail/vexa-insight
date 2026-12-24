/** How far the diagnostics index is through refreshing its stale rows. */
export type DiagnosticsOverviewProgress = {
  /** Domains that needed a check when the page opened. */
  readonly queued: number
  /** Of those, how many have been checked so far. */
  readonly done: number
  /** Of the checked ones, how many got no complete answer from DNS. */
  readonly incomplete: number
  /** Set when a batch failed; the remaining domains are left as they were. */
  readonly error: string | null
}

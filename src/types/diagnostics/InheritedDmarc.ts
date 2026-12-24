/** The parent record receivers apply to a domain without one of its own. */
export type InheritedDmarc = {
  /** The parent domain that publishes it. */
  readonly source: string
  readonly record: string
  /** The policy it gives this domain, after `sp` and `t`. */
  readonly policy: string
}

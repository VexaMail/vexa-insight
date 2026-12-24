/** A domain whose DMARC pass rate a compliance rule fired for. */
export type ComplianceMatch = {
  readonly domain: string
  /** DMARC pass rate in the last window, percent with one decimal. */
  readonly currentRate: number
  /** Same for the window before it; null for a floor rule. */
  readonly previousRate: number | null
  readonly messages: number
  /** The rule's `alertCondition` when it fired; absent in older firings. */
  readonly condition?: string
}

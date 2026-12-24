/** A sending address a new-source rule fired for. */
export type NewSourceMatch = {
  readonly domain: string
  readonly ip: string
  /** UTC day (YYYY-MM-DD) its first report for the domain begins; null when the report's date is unreadable. */
  readonly firstReportDate: string | null
  readonly messages: number
  /** DMARC pass rate of those messages, percent with one decimal. */
  readonly currentRate: number
}

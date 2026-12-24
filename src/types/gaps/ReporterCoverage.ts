/** How one receiver reports on one domain. */
export type ReporterCoverage = {
  readonly orgName: string
  /** Unix seconds of the end of its latest report. */
  readonly lastReportEnd: number
  readonly reportCount: number
  /** Reports in the 30 days up to its latest one. */
  readonly recentReportCount: number
  /** Median days between reports in those 30 days; null with one day only. */
  readonly typicalGapDays: number | null
  readonly daysSilent: number
  /** Quiet days this receiver is allowed; null when it is not a regular one. */
  readonly silentAfterDays: number | null
  /**
   * True when a regular receiver has been quiet for longer than
   * `silentAfterDays`, while a sporadic one going quiet is not news.
   */
  readonly silent: boolean
}

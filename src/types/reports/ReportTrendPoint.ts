/** DMARC totals of one report about one domain, a point of a list row trend. */
export type ReportTrendPoint = {
  readonly id: number
  readonly beginDate: number
  readonly orgName: string
  readonly domainId: number
  readonly totalMessages: number
  readonly dmarcPassCount: number
}

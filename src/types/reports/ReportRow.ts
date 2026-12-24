import type { ReportDmarcOutcome } from './ReportDmarcOutcome'

/**
 * Raw report row as returned from DB for list/detail.
 */
export type ReportRow = {
  id: number
  reportId: string
  orgName: string
  beginDate: number
  endDate: number
  sourceEmail: string | null
  ingestedAt: Date
  relatedDomains?: { domainId: number; domainName: string }[]
  dmarcOutcome?: ReportDmarcOutcome
  /**
   * DMARC pass rates of the same receiver's latest reports about the domain,
   * this one last.
   */
  passRateTrend?: number[]
}

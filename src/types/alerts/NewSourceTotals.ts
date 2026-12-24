import type { DomainComplianceTotals } from './DomainComplianceTotals'

/** Messages of an address new to a domain since its first report. */
export type NewSourceTotals = DomainComplianceTotals & {
  readonly domain: string
  readonly ip: string
  /** Begin of its first report for the domain, Unix seconds. */
  readonly firstReport: number
}

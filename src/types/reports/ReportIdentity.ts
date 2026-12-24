/**
 * What makes an aggregate report the same report. Receivers choose their own
 * ids, so an id only counts together with who sent it, the domain it covers and
 * the period; a receiver that sends no id is still told apart by the rest.
 */
export type ReportIdentity = {
  reportId: string
  orgName: string
  policyDomain: string
  beginDate: number
  endDate: number
}

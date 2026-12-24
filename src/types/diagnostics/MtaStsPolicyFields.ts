/**
 * Fields read from an MTA-STS policy file body.
 */
export type MtaStsPolicyFields = {
  /** Why senders cannot use this policy; null when they can. */
  policyProblem: string | null
  mode: string | null
  fileAge: string | null
  mxRecords: string[]
}

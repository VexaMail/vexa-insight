export type MtaStsResult = {
  /** The TXT record; several, which senders ignore, are one per line. */
  raw: string | null
  valid: boolean
  policyFileAccessible: boolean
  /** Why senders cannot use a policy file that was served; null when they can. */
  policyProblem: string | null
  policyHost: string | null
  mode: string | null
  fileAge: string | null
  mxRecords: string[]
}

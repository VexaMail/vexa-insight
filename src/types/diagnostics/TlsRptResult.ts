export type TlsRptResult = {
  /** The TXT record; several, which senders ignore, are one per line. */
  raw: string | null
  valid: boolean
  ruaAddresses: string[]
}

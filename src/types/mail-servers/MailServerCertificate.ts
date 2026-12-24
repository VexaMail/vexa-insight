export type MailServerCertificate = {
  readonly subject: string
  readonly issuer: string
  /** ISO timestamp of its last valid moment. */
  readonly validTo: string
}

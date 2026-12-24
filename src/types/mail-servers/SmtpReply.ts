/** One complete answer of an SMTP server. */
export type SmtpReply = {
  readonly code: number
  /** The text of each line, without its code. */
  readonly lines: readonly string[]
}

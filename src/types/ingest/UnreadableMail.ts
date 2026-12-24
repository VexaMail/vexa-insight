/** A report mail no version has been able to read yet, as listed. */
export type UnreadableMail = {
  readonly id: number
  readonly subject: string | null
  /** When the mail was sent, as its envelope says. */
  readonly emailDate: string | null
  /** When it was first found to be unreadable, ISO 8601. */
  readonly seenAt: string
  readonly accountLabel: string | null
  /** Whether its attachments are stored here and not only in the mailbox. */
  readonly isKept: boolean
}

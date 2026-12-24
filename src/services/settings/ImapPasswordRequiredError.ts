/** A mailbox moved to another server or user without a password for it. */
export class ImapPasswordRequiredError extends Error {
  override name = 'ImapPasswordRequiredError'

  constructor(label: string) {
    super(
      `Enter the password of mailbox "${label}" again: its server or username changed.`,
    )
  }
}

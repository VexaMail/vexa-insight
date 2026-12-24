/**
 * Minimal shape for a mailbox from IMAP LIST (path, flags and special-use).
 */
export type MailboxListItem = {
  path: string
  flags?: ReadonlySet<string>
  specialUse?: string | string[]
}

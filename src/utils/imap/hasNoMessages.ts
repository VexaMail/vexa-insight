import type { MailboxListItem } from '@/types/imap'

/**
 * Whether the server lists the mailbox only as a container, such as Gmail's
 * "[Gmail]". Opening one fails. imapflow also sets the flag on mailboxes that
 * do not exist.
 */
export function hasNoMessages(mailbox: MailboxListItem): boolean {
  return mailbox.flags?.has('\\Noselect') === true
}

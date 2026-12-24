import type { UnreadParts } from '@/types/imap'

/** Whether a message holds report attachments this app version cannot read. */
export function hasUnreadableParts(unread: UnreadParts): boolean {
  return (
    unread.skippedPartIds.length > 0 ||
    Object.keys(unread.unreadable).length > 0
  )
}

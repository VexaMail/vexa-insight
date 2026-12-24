import type { FetchMessageObject, ImapFlow } from 'imapflow'

/**
 * What identifies a message in `processed_messages`: its Message-ID, or where
 * it lies when it has none. A UID alone repeats across folders, and within one
 * once the server renumbers it under a new UIDVALIDITY.
 */
export function messageKey(
  client: ImapFlow,
  folder: string,
  message: FetchMessageObject,
): string {
  const messageId = message.envelope?.messageId
  if (messageId?.trim()) return messageId
  const uidValidity = client.mailbox ? String(client.mailbox.uidValidity) : ''
  return `uid:${folder}:${uidValidity}:${String(message.uid)}`
}

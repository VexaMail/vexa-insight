import type { UnparsedMessageInput } from '@/types/imap'

/** A mail with one zip attachment nothing could be read from. */
export function unreadableMail(
  imapAccountId: number,
  messageId: string,
  content: Buffer | null = null,
): UnparsedMessageInput {
  return {
    imapAccountId,
    messageId,
    subject: 'Report Domain: example.com',
    emailDate: '2026-01-15T12:00:00.000Z',
    bodyStructure: {
      type: 'application/zip',
      partId: '2',
      parameters: { name: 'example.com!example.org!1!2.zip' },
    },
    parts: { '2': { content } },
  }
}

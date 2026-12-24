import { insertUnparsedMessage } from '@/services/processed-messages'
import type { CollectReportInput, DownloadedPartsResult } from '@/types/imap'
import { reportMessageError } from './reportMessageError'

/**
 * Ends a message with report attachments that cannot be read: it stays in its
 * mailbox, later polls skip it, and those parts are kept for a later version.
 */
export async function recordUnparsedMessage(
  { account, bodyStructure, options, summary, uidStr }: CollectReportInput,
  parts: DownloadedPartsResult,
): Promise<void> {
  insertUnparsedMessage({
    imapAccountId: account.id,
    ...summary,
    bodyStructure,
    parts,
  })
  await reportMessageError({
    accountId: account.id,
    emailDate: summary.emailDate,
    error:
      'not every attachment of this message holds a readable DMARC, TLS or failure report',
    options,
    uidStr,
  })
}

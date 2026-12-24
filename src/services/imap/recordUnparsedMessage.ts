import { insertUnparsedMessage } from '@/services/processed-messages'
import type { CollectReportInput, DownloadedPartsResult } from '@/types/imap'
import { reportMessageError } from './reportMessageError'

/**
 * Ends a message that was downloaded but held no readable report: it stays in
 * its mailbox, later polls skip it, and its parts are kept for a later version.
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
    error: 'no readable DMARC, TLS or failure report in this message',
    options,
    uidStr,
  })
}

import { insertUnparsedMessage } from '@/services/processed-messages'
import type { CollectForensicReportInput } from '@/types/imap'
import { reportMessageError } from './reportMessageError'

/**
 * Ends a message that was downloaded but held no readable report: it stays in
 * its mailbox, and later polls skip it.
 */
export async function recordUnparsedMessage({
  account,
  options,
  summary,
  uidStr,
}: CollectForensicReportInput): Promise<void> {
  await insertUnparsedMessage(account.id, summary.messageId)
  await reportMessageError({
    accountId: account.id,
    emailDate: summary.emailDate,
    error: 'no readable DMARC, TLS or failure report in this message',
    options,
    uidStr,
  })
}

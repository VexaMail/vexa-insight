import type { FetchAttachmentsOptions } from '@/types/imap'
import { notifyProgress } from './notifyProgress'

/**
 * Logs once per poll of an account how many of its messages were known. One
 * line stands for all of them, because every poll meets every message in the
 * ingestion window again; it is also what shows that a quiet mailbox answers.
 */
export async function reportAlreadyProcessed(
  accountId: number,
  options: FetchAttachmentsOptions,
  count: number,
): Promise<void> {
  if (count === 0) return
  await notifyProgress(options, {
    accountId,
    step: 'already_processed',
    subject: `${count.toLocaleString('en-US')} ${count === 1 ? 'message' : 'messages'} processed before`,
    uid: 'already-processed',
  })
}

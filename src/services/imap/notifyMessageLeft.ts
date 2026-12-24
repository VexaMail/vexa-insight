import type { FinalizeProcessedMessageInput } from '@/types/imap'
import { notifyProgress } from './notifyProgress'

/** Closes the progress of a message left in the mailbox for a later poll. */
export async function notifyMessageLeft({
  account,
  emailDate,
  options,
  subject,
  uidStr,
}: FinalizeProcessedMessageInput): Promise<void> {
  await notifyProgress(options, {
    accountId: account.id,
    emailDate,
    subject,
    uid: uidStr,
    step: 'done',
  })
}

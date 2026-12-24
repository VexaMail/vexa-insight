import type { HandleAlreadyProcessedInput } from '@/types/imap'
import { handlePostProcessAndReport } from '@/utils/imap'

/**
 * Counts a message already in processed_messages, and applies what is left of
 * its post-processing: an earlier poll may have failed to move it. No event is
 * logged, since this happens to the same messages on every poll.
 */
export async function handleAlreadyProcessed({
  client,
  account,
  folder,
  uid,
  info,
  options,
}: HandleAlreadyProcessedInput): Promise<void> {
  options.onAlreadyProcessed?.()
  await handlePostProcessAndReport({
    accountId: account.id,
    client,
    context: 'already processed',
    emailDate: info.date,
    markAsReadAfterProcess:
      options.markAsReadAfterProcess && info.env?.flags?.has('\\Seen') !== true,
    moveToTrashAfterProcess: options.moveToTrashAfterProcess,
    postProcessAction: options.postProcessAction,
    postProcessFolder: options.postProcessFolder ?? null,
    sourceFolder: folder,
    subject: info.subject,
    trashPath: options.trashPath ?? null,
    uidStr: String(uid),
  })
}

import type {
  CollectedMessage,
  ProcessUnprocessedUidsInput,
} from '@/types/imap'
import { processOneMessageUid } from './processOneMessageUid'

/**
 * Fetch the unprocessed UIDs of a chunk one by one, yielding each report
 * message, so only one message's attachments are in memory at a time. One IMAP
 * connection runs its commands in turn, so parallel fetches gained nothing.
 * A stop is honoured before a download, so a downloaded message is always
 * ingested and recorded.
 */
export async function* processUnprocessedUids({
  client,
  account,
  folder,
  uids,
  uidToMidMap,
  options,
}: ProcessUnprocessedUidsInput): AsyncGenerator<CollectedMessage> {
  for (const uid of uids) {
    if (await options.getAbortRequested?.()) return
    const message = await processOneMessageUid({
      client,
      account,
      uid,
      folder,
      options,
      providedEnvMsg: uidToMidMap.get(uid)?.env,
    })
    if (message !== null) yield message
  }
}

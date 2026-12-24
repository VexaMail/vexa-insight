import type { ProcessChunkInput } from '@/types/imap'
import { isConnectionGone } from '@/utils/imap'
import type { FetchMessageObject } from 'imapflow'

/**
 * Envelopes, flags and MIME structures of a chunk. When the server refuses the
 * chunk, that is one error of the poll and the next chunk is tried; a lost
 * connection ends the folder.
 */
export async function fetchEnvelopesForChunk({
  chunk,
  client,
  folder,
  options,
}: ProcessChunkInput): Promise<FetchMessageObject[]> {
  const envMessages: FetchMessageObject[] = []
  try {
    for await (const msg of client.fetch(
      chunk.join(','),
      { envelope: true, bodyStructure: true, flags: true, uid: true },
      { uid: true },
    )) {
      envMessages.push(msg)
    }
  } catch (err: unknown) {
    if (isConnectionGone(client, err)) throw err
    const reason = err instanceof Error ? err.message : String(err)
    options.onError?.(
      `${String(chunk.length)} messages in ${folder} could not be listed: ${reason}`,
    )
    return []
  }
  return envMessages
}

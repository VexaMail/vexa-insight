import type { ProcessChunkInput, UidInfo } from '@/types/imap'
import { envelopeDateToIso, messageKey } from '@/utils/imap'
import type { FetchMessageObject } from 'imapflow'

export function buildUidToMidMap(
  { client, folder }: Pick<ProcessChunkInput, 'client' | 'folder'>,
  envMessages: FetchMessageObject[],
): {
  uidToMidMap: Map<number, UidInfo>
  messageIdsToLookup: string[]
} {
  const uidToMidMap = new Map<number, UidInfo>()
  const messageIdsToLookup: string[] = []

  for (const msg of envMessages) {
    const msgUid = msg.uid
    const envelope = msg.envelope
    const mid = messageKey(client, folder, msg)
    const date = envelopeDateToIso(envelope?.date)
    const subject = envelope?.subject

    uidToMidMap.set(msgUid, {
      mid,
      ...(date !== undefined && { date }),
      ...(subject !== undefined && { subject }),
      env: msg,
    })
    messageIdsToLookup.push(mid)
  }

  return { uidToMidMap, messageIdsToLookup }
}

import type { CollectedMessage, ProcessOneMessageUidInput } from '@/types/imap'
import {
  describeDeferredMessage,
  isConnectionGone,
  messageKey,
  summarizeEnvelope,
} from '@/utils/imap'
import { collectReportAttachments } from './collectReportAttachments'
import { fetchEnvelopeMessage } from './fetchEnvelopeMessage'
import { getBodyStructure } from './getBodyStructure'
import { reportMessageError } from './reportMessageError'

/**
 * Processes a single message UID: fetch, download parts, parse report
 * attachments (or the ARF parts of a failure report).
 * Returns the collected message, not yet finalized; null when it held no
 * report or the download failed, which is one error of the poll. Throws when
 * the connection is lost, because no other message can be read then either.
 */
export async function processOneMessageUid(
  input: ProcessOneMessageUidInput,
): Promise<CollectedMessage | null> {
  const { account, client, folder, options, providedEnvMsg, uid } = input
  const uidStr = String(uid)
  let emailDate: string | undefined
  let messageId = '(unknown)'

  try {
    const envMsg = await fetchEnvelopeMessage(client, uidStr, providedEnvMsg)
    if (!envMsg) return null

    const summary = summarizeEnvelope(
      envMsg,
      messageKey(client, folder, envMsg),
    )
    emailDate = summary.emailDate
    messageId = summary.messageId

    const bodyStructure = await getBodyStructure(client, uidStr, envMsg)
    if (!bodyStructure) return null

    return await collectReportAttachments({
      account,
      client,
      folder,
      options,
      uidStr,
      bodyStructure,
      summary,
    })
  } catch (error: unknown) {
    await reportMessageError({
      accountId: account.id,
      emailDate,
      error,
      options,
      uidStr,
    })
    if (isConnectionGone(client, error)) throw error
    const reason = error instanceof Error ? error.message : String(error)
    options.onError?.(
      describeDeferredMessage({ folder, messageId, uidStr }, reason),
    )
    return null
  }
}

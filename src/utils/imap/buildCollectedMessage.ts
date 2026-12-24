import type {
  AttachmentResult,
  CollectedMessage,
  CollectReportInput,
  UnreadParts,
} from '@/types/imap'

/** Pairs a message's downloaded reports with the bookkeeping deferred to after ingest. */
export function buildCollectedMessage(
  input: CollectReportInput,
  attachments: AttachmentResult[],
  unread: UnreadParts,
): CollectedMessage {
  const { account, client, folder, options, summary, uidStr } = input
  return {
    attachments,
    source: input,
    unread,
    finalize: {
      account,
      attachmentCount: attachments.length,
      client,
      emailDate: summary.emailDate,
      folder,
      messageId: summary.messageId,
      options,
      subject: summary.subject,
      uidStr,
    },
  }
}

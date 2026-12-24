import type { EnvelopeSummary } from '@/types/imap'
import type { FetchMessageObject } from 'imapflow'
import { envelopeDateToIso } from './envelopeDateToIso'

/** Subject and ISO date of a message, with the key that identifies it. */
export function summarizeEnvelope(
  envMsg: FetchMessageObject,
  messageId: string,
): EnvelopeSummary {
  return {
    subject: envMsg.envelope?.subject,
    emailDate: envelopeDateToIso(envMsg.envelope?.date),
    messageId,
  }
}

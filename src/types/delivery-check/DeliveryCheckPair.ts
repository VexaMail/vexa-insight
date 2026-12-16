/**
 * One owner-approved sender/mailbox pair. Both addresses come from operator
 * configuration only, never from a request: a delivery check has no
 * caller-supplied recipient.
 */
export type DeliveryCheckPair = {
  id: number
  /** Address the test message is sent from, on a domain the operator owns. */
  senderAddress: string
  /** Owner-controlled mailbox the message is sent to and read back from. */
  receivingMailbox: string
  /** ISO timestamp of the owner's approval; null until approved. */
  ownerApprovedAt: string | null
  enabled: boolean
}

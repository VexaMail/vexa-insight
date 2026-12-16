import type { DeliveryCheckFolderRole } from './DeliveryCheckFolderRole'

/** Raw facts recorded for one run. Times are epoch milliseconds. */
export type DeliveryCheckObservation = {
  startedAt: number
  connectedAt: number | null
  connectionFailed: boolean
  smtpReplyCode: number | null
  smtpRepliedAt: number | null
  arrivedAt: number | null
  /** Null when the mailbox does not reveal which folder holds the message. */
  arrivalFolderRole: DeliveryCheckFolderRole | null
}

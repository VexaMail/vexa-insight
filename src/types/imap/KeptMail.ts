import type { DownloadedPartsResult } from './DownloadedPartsResult'

/** An unreadable message with the attachments kept from its download. */
export type KeptMail = {
  readonly id: number
  readonly imapAccountId: number
  readonly messageId: string
  readonly bodyStructure: unknown
  readonly parts: DownloadedPartsResult
}

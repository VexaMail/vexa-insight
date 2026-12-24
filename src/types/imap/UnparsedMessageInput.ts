import type { DownloadedPartsResult } from './DownloadedPartsResult'
import type { EnvelopeSummary } from './EnvelopeSummary'

/** A downloaded message that held no readable report. */
export type UnparsedMessageInput = EnvelopeSummary & {
  readonly imapAccountId: number
  readonly bodyStructure: unknown
  readonly parts: DownloadedPartsResult
}

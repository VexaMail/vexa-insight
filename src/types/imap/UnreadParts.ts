import type { DownloadedPartsResult } from './DownloadedPartsResult'

/** What is left of a message after the reports that could be read. */
export type UnreadParts = {
  /** Requested, but the server returned no content. */
  readonly missingPartIds: string[]
  /** Downloaded, but holding no readable report. */
  readonly unreadable: DownloadedPartsResult
  /** Never requested, for their size or number. */
  readonly skippedPartIds: string[]
}

import type { MessageIngestOutcome } from './MessageIngestOutcome'

/** What reading the kept mail again produced. */
export type ReadKeptMailResult = MessageIngestOutcome & {
  /** Messages whose reports are now stored. */
  read: number
  /** Messages that still hold no readable report. */
  unreadable: number
}

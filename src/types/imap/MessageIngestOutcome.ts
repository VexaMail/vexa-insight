/** What ingesting the attachments of one message produced. */
export type MessageIngestOutcome = {
  ingested: number
  skipped: number
  errors: string[]
  /** One of its reports is about a domain that is not monitored (yet). */
  hasUnknownDomain?: boolean
}

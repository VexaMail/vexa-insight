/**
 * Result of ingesting one DMARC attachment (parse + ingest, or error).
 */
export type IngestOneAttachmentResult = {
  error?: string
  ingested: boolean
  /** A failure report of a domain with no aggregate report yet. */
  hasUnknownDomain?: boolean
}

/** One mail of the fake IMAP server, with a zip attachment per part. */
export type FakeMail = {
  uid: number
  /** Left out for a mail without that header. */
  messageId?: string
  subject?: string
  seen?: boolean
  /** Attachment contents by part id; null when the server returns none. */
  parts: Record<string, Buffer | null>
  /** Announced attachment sizes by part id. */
  sizes?: Record<string, number>
  /** Thrown instead of answering the download. */
  downloadError?: Error
}

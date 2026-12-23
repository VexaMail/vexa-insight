/**
 * Minimal type for ImapFlow bodyStructure part for walking the MIME tree
 * without depending on imapflow internals.
 */
export type BodyStructurePart = {
  partId: string | null
  type: string
  /** Encoded size in bytes, as the IMAP server reports it. */
  size?: number
  parameters?: Partial<Record<string, string>>
  dispositionParameters?: Partial<Record<string, string>>
  childNodes?: BodyStructurePart[]
}

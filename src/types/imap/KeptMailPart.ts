/** One attachment of an unreadable message, as stored. */
export type KeptMailPart = {
  readonly partId: string
  readonly content: Buffer
}

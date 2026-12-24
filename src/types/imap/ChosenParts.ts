/** The report attachments of a message, split by whether they are downloaded. */
export type ChosenParts = {
  readonly partIds: string[]
  /** Left out for their size, or because the message has too many. */
  readonly skippedPartIds: string[]
}

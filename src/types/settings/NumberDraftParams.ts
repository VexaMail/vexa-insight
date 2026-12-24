export type NumberDraftParams = {
  readonly value: number
  /** Applied while the field is empty or holds no number. */
  readonly fallback: number
  readonly onCommit: (value: number) => void
}

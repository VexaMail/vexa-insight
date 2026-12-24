export type RecordPreviewProps = {
  /** Where it is published: "TXT" or "HTTPS". */
  readonly kind: string
  readonly host: string
  readonly value: string
  /** What the form still needs; shown instead of a value that is not valid. */
  readonly missing?: string | undefined
}

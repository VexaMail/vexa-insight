export type IngestTotalHintProps = {
  readonly hint: string
  /** Signed change against the previous window; null when not comparable. */
  readonly delta: string | null
}

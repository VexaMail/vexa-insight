export type VerdictProps = Readonly<{
  result: string | null
  /** The domain the result is about. */
  domain?: string | null
  /** Whether that domain matches the sender; left out when it does not apply. */
  aligned?: boolean
}>

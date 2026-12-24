export type UseRetryUnreadableMailReturn = {
  readonly retrying: boolean
  /** What the last try produced, for the button's status line. */
  readonly message: string | null
  readonly retry: () => void
}

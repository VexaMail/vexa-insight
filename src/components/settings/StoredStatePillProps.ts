export type StoredStatePillProps = {
  readonly isSet: boolean
  readonly setLabel: string
  readonly unsetLabel: string
  /** The stored state could not be read. */
  readonly loadFailed: boolean
}

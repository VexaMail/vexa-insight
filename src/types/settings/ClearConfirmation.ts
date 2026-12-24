/** Whether a clear is waiting for its confirmation, and the ways out of it. */
export type ClearConfirmation = {
  readonly isAsking: boolean
  readonly ask: () => void
  readonly cancel: () => void
  readonly confirm: () => void
}

export type RetryUnreadableMailResponse = {
  readonly data: {
    readonly read: number
    readonly unreadable: number
    readonly errors: readonly string[]
  }
}

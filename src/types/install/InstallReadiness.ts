/** Whether the instance is set up, and whether setting it up takes a token. */
export type InstallReadiness = {
  readonly installed: boolean
  readonly requiresToken: boolean
}

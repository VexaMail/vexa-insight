/** What a policy at `pct` would have done to the failing mail of the window. */
export type PctSimulation = {
  readonly pct: number
  readonly affectedMessages: number
  readonly legitimateMessagesAffected: number
}

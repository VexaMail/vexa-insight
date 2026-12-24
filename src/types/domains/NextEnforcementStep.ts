import type { PctSimulation } from '@/types/enforcement'

/** The one change that moves a domain closer to full enforcement. */
export type NextEnforcementStep = {
  readonly headline: string
  readonly detail: string
  /** Effect of each rollout step still ahead; empty when none applies. */
  readonly simulations: readonly PctSimulation[]
}

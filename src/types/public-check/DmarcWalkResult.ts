import type { PublicDmarcCandidate } from './PublicDmarcCandidate'

export type DmarcWalkResult = {
  /** True when a lookup got no answer, so the policy is unknown. */
  readonly failed: boolean
  /** The record that covers the domain, null when no parent has one. */
  readonly candidate: PublicDmarcCandidate | null
}

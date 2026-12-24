import type { AlertMatch } from './AlertMatch'

/** One stored firing of an alert rule. */
export type AlertFiring = {
  readonly id: number
  /** Unix seconds. */
  readonly firedAt: number
  readonly matches: readonly AlertMatch[]
}

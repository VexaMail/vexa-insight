import type { SpfMechanismName } from './SpfMechanismName'

/** A mechanism's parsed arguments. */
export type SpfMechanismFields = {
  readonly name: SpfMechanismName
  /** Domain-spec or network; null when the mechanism takes the current domain. */
  readonly value: string | null
  readonly cidr4: number
  readonly cidr6: number
}

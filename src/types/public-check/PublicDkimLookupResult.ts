import type { PublicDkimAnswer } from './PublicDkimAnswer'

export type PublicDkimLookupResult = {
  keys: PublicDkimAnswer[]
  /** Some selector could not be looked up. */
  unavailable: boolean
}

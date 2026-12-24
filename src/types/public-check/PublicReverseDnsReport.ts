import type { PublicCheck } from './PublicCheck'

/** What public DNS says about the names of one address. */
export type PublicReverseDnsReport = {
  readonly address: string
  readonly checkedAt: string
  readonly check: PublicCheck
}

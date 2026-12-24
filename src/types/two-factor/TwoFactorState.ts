import type { TwoFactorSetup } from './TwoFactorSetup'

/** What the account page shows about the second factor. */
export type TwoFactorState = {
  readonly status: 'off' | 'setup' | 'on'
  readonly setup?: TwoFactorSetup
  /** Shown once, when the second factor is turned on. */
  readonly recoveryCodes?: readonly string[]
  readonly error?: string
}

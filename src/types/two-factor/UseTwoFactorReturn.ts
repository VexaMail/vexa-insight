import type { TwoFactorState } from './TwoFactorState'

export type UseTwoFactorReturn = {
  readonly state: TwoFactorState
  readonly action: (formData: FormData) => void
  readonly isPending: boolean
}

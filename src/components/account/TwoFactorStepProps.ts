import type { TwoFactorState } from '@/types/two-factor'

export type TwoFactorStepProps = Readonly<{
  state: TwoFactorState
  isPending: boolean
  action: (formData: FormData) => void
}>

import type { TwoFactorState } from '@/types/two-factor'

export type TwoFactorPanelProps = Readonly<{
  initialStatus: TwoFactorState['status']
}>

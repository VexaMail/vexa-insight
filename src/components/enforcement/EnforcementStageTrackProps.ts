import type { EnforcementStage, NextEnforcementStep } from '@/types/domains'

export type EnforcementStageTrackProps = {
  readonly stages: readonly EnforcementStage[]
  readonly nextStep: NextEnforcementStep | null
}

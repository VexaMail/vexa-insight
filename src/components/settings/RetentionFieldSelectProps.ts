import type { RetentionField } from '@/types/retention'

export type RetentionFieldSelectProps = {
  readonly field: RetentionField
  readonly days: number
  readonly onChange: (days: number) => void
}

import type { RetentionSettings } from '@/types/retention'

export type RetentionSectionProps = {
  readonly values: RetentionSettings
  readonly onChange: (key: keyof RetentionSettings, days: number) => void
}

import type { AlertRule } from '@/types/alerts'

export type AlertRuleRetentionWarningProps = {
  readonly rule: AlertRule
  /** Days reports are kept; 0 keeps them forever. */
  readonly reportDays: number
}

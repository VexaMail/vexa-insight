import type { UseAlertRulesSectionReturn } from '@/types/settings'

export type AlertRuleListProps = {
  readonly rules: UseAlertRulesSectionReturn
  /** Days reports are kept; 0 keeps them forever. */
  readonly reportDays: number
}

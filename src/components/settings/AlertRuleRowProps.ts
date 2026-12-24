import type { AlertRule } from '@/types/alerts'
import type { RowActionsState } from '@/types/settings'

export type AlertRuleRowProps = {
  readonly rule: AlertRule
  /** Days reports are kept; 0 keeps them forever. */
  readonly reportDays: number
  readonly actions: RowActionsState
  readonly onEdit: () => void
}

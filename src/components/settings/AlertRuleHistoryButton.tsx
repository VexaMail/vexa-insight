import { ALERT_FIRING_HISTORY_LIMIT } from '@/constants/alerts'
import type { AlertRuleHistoryButtonProps } from './AlertRuleHistoryButtonProps'
import { AlertRuleHistoryList } from './AlertRuleHistoryList'
import { HistoryDialogButton } from './HistoryDialogButton'

/** Opens the latest firings of one rule. */
export function AlertRuleHistoryButton({
  rule,
}: Readonly<AlertRuleHistoryButtonProps>) {
  return (
    <HistoryDialogButton
      label={`Show the firings of ${rule.name}`}
      title={`Firings of ${rule.name}`}
      description={`The last ${String(ALERT_FIRING_HISTORY_LIMIT)} firings, newest first.`}
    >
      <AlertRuleHistoryList ruleId={rule.id} />
    </HistoryDialogButton>
  )
}

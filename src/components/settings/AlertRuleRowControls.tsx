import { AlertRuleHistoryButton } from './AlertRuleHistoryButton'
import type { AlertRuleRowProps } from './AlertRuleRowProps'
import { EnabledSwitch } from './EnabledSwitch'
import { RowActionButtons } from './RowActionButtons'

/** Enable switch, history, edit and delete of one alert rule. */
export function AlertRuleRowControls({
  rule,
  actions,
  onEdit,
}: Readonly<AlertRuleRowProps>) {
  const busy = actions.busyId === rule.id
  return (
    <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:justify-end">
      <EnabledSwitch
        checked={rule.enabled}
        label={`Enable ${rule.name}`}
        disabled={busy}
        onChange={(enabled) => {
          void actions.toggleEnabled(rule.id, enabled)
        }}
      />
      <RowActionButtons
        name={rule.name}
        busy={busy}
        onEdit={onEdit}
        onDelete={() => {
          actions.askDelete({ id: rule.id, name: rule.name })
        }}
      >
        <AlertRuleHistoryButton rule={rule} />
      </RowActionButtons>
    </div>
  )
}

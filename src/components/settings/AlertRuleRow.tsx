import { IconTile, StatusPill } from '@/components/ui'
import { ALERT_RULE_KIND_DESCRIPTIONS } from '@/constants/settings'
import { describeAlertRule } from '@/utils/settings'
import { BellRing } from 'lucide-react'
import { AlertRuleLastFired } from './AlertRuleLastFired'
import { AlertRuleRetentionWarning } from './AlertRuleRetentionWarning'
import { AlertRuleRowControls } from './AlertRuleRowControls'
import type { AlertRuleRowProps } from './AlertRuleRowProps'

/** One alert rule: kind, scope, condition, last firing and controls. */
export function AlertRuleRow(props: Readonly<AlertRuleRowProps>) {
  const { rule, reportDays } = props
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <IconTile size="sm" tone={rule.enabled ? 'info' : 'unknown'}>
        <BellRing />
      </IconTile>
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-foreground text-sm font-medium">{rule.name}</p>
          <StatusPill tone="neutral">
            {ALERT_RULE_KIND_DESCRIPTIONS[rule.kind].label}
          </StatusPill>
          <StatusPill tone={rule.domainName === null ? 'info' : 'neutral'}>
            <span className={rule.domainName === null ? '' : 'font-mono'}>
              {rule.domainName ?? 'All domains'}
            </span>
          </StatusPill>
        </div>
        <p className="text-muted-foreground text-xs">
          {describeAlertRule(rule)}
        </p>
        <AlertRuleRetentionWarning rule={rule} reportDays={reportDays} />
        <AlertRuleLastFired lastFiredAt={rule.lastFiredAt} />
      </div>
      <AlertRuleRowControls {...props} />
    </li>
  )
}

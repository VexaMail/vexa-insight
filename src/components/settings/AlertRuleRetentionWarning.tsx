import { needsLongerRetention } from '@/utils/alerts'
import { AlertTriangle } from 'lucide-react'
import type { AlertRuleRetentionWarningProps } from './AlertRuleRetentionWarningProps'

/** Says that a drop rule looks back further than reports are kept. */
export function AlertRuleRetentionWarning({
  rule,
  reportDays,
}: Readonly<AlertRuleRetentionWarningProps>) {
  if (!needsLongerRetention(rule, reportDays)) return null
  return (
    <p className="text-warning flex items-start gap-2 text-xs">
      <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
      <span>
        This rule may never fire: it compares {2 * rule.windowDays} days of
        reports, and data retention keeps {reportDays}. Shorten its window or
        keep reports longer.
      </span>
    </p>
  )
}

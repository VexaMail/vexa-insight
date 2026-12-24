import type { AlertRule } from '@/types/alerts'

/**
 * Whether a drop rule compares with a window that is, in whole or in part,
 * already deleted when reports are kept for `reportDays` (0 keeps them all).
 */
export function needsLongerRetention(
  rule: AlertRule,
  reportDays: number,
): boolean {
  return (
    rule.kind === 'compliance_drop' &&
    reportDays > 0 &&
    reportDays < 2 * rule.windowDays
  )
}

import type { AlertRule } from '@/types/alerts'

/** Alert rule kinds in the order the settings page lists them. */
export const ALERT_RULE_KINDS: readonly AlertRule['kind'][] = [
  'compliance_drop',
  'compliance_below',
  'new_source',
]

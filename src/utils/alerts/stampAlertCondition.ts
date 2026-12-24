import type { AlertMatch, AlertRule } from '@/types/alerts'
import { alertCondition } from './alertCondition'

/** The matches as stored: each domain with the condition it met. */
export function stampAlertCondition(
  rule: AlertRule,
  matches: readonly AlertMatch[],
): AlertMatch[] {
  const condition = alertCondition(rule)
  return matches.map((match) =>
    'ip' in match ? match : { ...match, condition },
  )
}

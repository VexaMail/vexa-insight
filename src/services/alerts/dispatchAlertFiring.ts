import { ALERT_RULE_EVENTS } from '@/constants/alerts'
import { MAX_WEBHOOK_LIST_ITEMS } from '@/constants/notifications'
import { fireAndForgetDispatch } from '@/services/notifications'
import type { AlertMatch, AlertRule } from '@/types/alerts'

/** Sends a firing to the webhooks subscribed to the event of its rule kind. */
export function dispatchAlertFiring(
  rule: AlertRule,
  matches: readonly AlertMatch[],
): void {
  const { id, name, kind, threshold, windowDays, minMessages } = rule
  fireAndForgetDispatch(
    ALERT_RULE_EVENTS[kind],
    kind === 'new_source'
      ? {
          rule: { id, name, kind, windowDays, minMessages },
          sources: matches.slice(0, MAX_WEBHOOK_LIST_ITEMS),
          sourceCount: matches.length,
        }
      : { rule: { id, name, kind, threshold, windowDays }, domains: matches },
  )
}

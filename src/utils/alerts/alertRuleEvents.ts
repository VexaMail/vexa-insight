import { ALERT_RULE_EVENTS } from '@/constants/alerts'
import type { AlertRule } from '@/types/alerts'
import type { WebhookEvent } from '@/types/notifications'

/** The webhook events the enabled rules send, each once. */
export function alertRuleEvents(rules: readonly AlertRule[]): WebhookEvent[] {
  const events = rules
    .filter((rule) => rule.enabled)
    .map((rule) => ALERT_RULE_EVENTS[rule.kind])
  return [...new Set(events)]
}

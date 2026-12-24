import type { AlertRule } from '@/types/alerts'
import type { WebhookEvent } from '@/types/notifications'

/** The webhook event each kind of alert rule sends when it fires. */
export const ALERT_RULE_EVENTS: Record<AlertRule['kind'], WebhookEvent> = {
  compliance_drop: 'auth.fail_rate_spike',
  compliance_below: 'auth.fail_rate_spike',
  new_source: 'new_source.detected',
}

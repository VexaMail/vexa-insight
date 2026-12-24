import { alertRuleEvents } from '@/utils/alerts'
import { AlertDeliveryWarning } from './AlertDeliveryWarning'
import type { AlertDeliveryWarningsProps } from './AlertDeliveryWarningsProps'

/** One line per event the rules send, once the endpoints have been read. */
export function AlertDeliveryWarnings({
  rules,
  webhooks,
}: Readonly<AlertDeliveryWarningsProps>) {
  // Until then an empty list does not mean that nothing subscribes.
  if (webhooks.loading || webhooks.error !== null) return null
  return alertRuleEvents(rules).map((event) => (
    <AlertDeliveryWarning key={event} event={event} webhooks={webhooks.items} />
  ))
}

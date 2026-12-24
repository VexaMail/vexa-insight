import type { WebhookDeliveryResult } from './WebhookDeliveryResult'

/** The last result of a delivery and how many requests it took. */
export type WebhookDeliveryOutcome = WebhookDeliveryResult & {
  attempts: number
}

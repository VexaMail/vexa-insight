import type { WebhookEvent } from '@/types/notifications'
import type { WebhookEndpointPublic } from '@/types/settings'

export type AlertDeliveryWarningProps = {
  /** The event the rules in question send. */
  readonly event: WebhookEvent
  readonly webhooks: readonly WebhookEndpointPublic[]
}

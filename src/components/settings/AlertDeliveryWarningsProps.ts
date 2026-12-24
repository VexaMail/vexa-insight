import type { AlertRule } from '@/types/alerts'
import type {
  AdminCollectionState,
  WebhookEndpointPublic,
} from '@/types/settings'

export type AlertDeliveryWarningsProps = {
  readonly rules: readonly AlertRule[]
  readonly webhooks: AdminCollectionState<WebhookEndpointPublic>
}

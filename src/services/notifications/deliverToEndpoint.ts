import type {
  WebhookDeliveryOutcome,
  WebhookEndpointRow,
} from '@/types/notifications'
import { log } from '@/utils/log'
import { deliverWebhookWithRetry } from './deliverWebhookWithRetry'
import { readWebhookSecret } from './readWebhookSecret'
import { signWebhookPayload } from './signWebhookPayload'
import { WEBHOOK_SECRET_UNREADABLE_ERROR } from './webhookSecretUnreadableError'

/**
 * Signs and delivers one body to one endpoint. When the signing secret cannot
 * be read nothing is sent: an unsigned request would quietly drop the check the
 * receiver relies on.
 */
export async function deliverToEndpoint(
  endpoint: WebhookEndpointRow,
  body: string,
  retryDelaysMs?: readonly number[],
): Promise<WebhookDeliveryOutcome> {
  let secret: string | null
  try {
    secret = readWebhookSecret(endpoint.secret)
  } catch (err) {
    log.error('webhook.secret_unreadable', {
      endpointId: endpoint.id,
      err: err instanceof Error ? err.message : String(err),
    })
    return {
      status: null,
      error: WEBHOOK_SECRET_UNREADABLE_ERROR,
      retryable: false,
      attempts: 0,
    }
  }
  const signature = secret ? signWebhookPayload(body, secret) : null
  return deliverWebhookWithRetry(
    { url: endpoint.url, body, signature },
    retryDelaysMs,
  )
}

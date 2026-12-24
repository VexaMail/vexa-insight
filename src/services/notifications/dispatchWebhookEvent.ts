import type { WebhookEvent, WebhookPayload } from '@/types/notifications'
import { deliverToEndpoint } from './deliverToEndpoint'
import { listWebhookEndpoints } from './listWebhookEndpoints'
import { recordWebhookDelivery } from './recordWebhookDelivery'

/**
 * Sends an event to every enabled endpoint subscribed to it and records each
 * outcome. `retryDelaysMs` defaults to the backoff
 * schedule; pass `[]` for a single attempt where a caller waits on the result.
 * `onlyEndpointId` narrows delivery to that endpoint (still enabled and
 * subscribed). Returns how many endpoints it tried.
 */
export async function dispatchWebhookEvent(
  event: WebhookEvent,
  data: Record<string, unknown>,
  retryDelaysMs?: readonly number[],
  onlyEndpointId?: number,
): Promise<number> {
  const endpoints = listWebhookEndpoints().filter(
    (e) =>
      (onlyEndpointId === undefined || e.id === onlyEndpointId) &&
      e.enabled &&
      e.events
        .split(',')
        .map((s) => s.trim())
        .includes(event),
  )
  if (endpoints.length === 0) return 0

  const payload: WebhookPayload = {
    event,
    timestamp: new Date().toISOString(),
    source: 'vexa-insight',
    data,
  }
  const body = JSON.stringify(payload)

  await Promise.all(
    endpoints.map(async (endpoint) => {
      const result = await deliverToEndpoint(endpoint, body, retryDelaysMs)
      recordWebhookDelivery(endpoint.id, event, result)
    }),
  )
  return endpoints.length
}

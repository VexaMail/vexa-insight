import { getDb, webhookEndpoints } from '@/lib/db'
import type { WebhookEvent, WebhookPayload } from '@/types/notifications'
import { eq } from 'drizzle-orm'
import { deliverToEndpoint } from './deliverToEndpoint'
import { listWebhookEndpoints } from './listWebhookEndpoints'

/**
 * Sends an event to every enabled endpoint subscribed to it and records each
 * outcome on the endpoint row. `retryDelaysMs` defaults to the backoff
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
  const db = getDb()

  await Promise.all(
    endpoints.map(async (endpoint) => {
      const result = await deliverToEndpoint(endpoint, body, retryDelaysMs)
      const now = new Date()
      db.update(webhookEndpoints)
        .set({
          lastDispatchAt: now,
          lastStatus: result.status ? String(result.status) : 'error',
          lastError: result.error,
          lastAttempts: result.attempts,
          updatedAt: now,
        })
        .where(eq(webhookEndpoints.id, endpoint.id))
        .run()
    }),
  )
  return endpoints.length
}

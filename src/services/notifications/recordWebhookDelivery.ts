import { WEBHOOK_DELIVERY_HISTORY_LIMIT } from '@/constants/notifications'
import { getDb, webhookDeliveries, webhookEndpoints } from '@/lib/db'
import type {
  WebhookDeliveryOutcome,
  WebhookEvent,
} from '@/types/notifications'
import { and, desc, eq, notInArray } from 'drizzle-orm'

/**
 * Stores one delivery as the endpoint's last one and in its history, which
 * keeps the newest `WEBHOOK_DELIVERY_HISTORY_LIMIT` rows. An endpoint deleted
 * while the delivery was in flight leaves nothing to record.
 */
export function recordWebhookDelivery(
  endpointId: number,
  event: WebhookEvent,
  result: WebhookDeliveryOutcome,
): void {
  const now = new Date()
  const status = result.status === null ? 'error' : String(result.status)
  const { error, attempts } = result
  getDb().transaction((tx) => {
    const updated = tx
      .update(webhookEndpoints)
      .set({
        lastDispatchAt: now,
        lastStatus: status,
        lastError: error,
        lastAttempts: attempts,
        updatedAt: now,
      })
      .where(eq(webhookEndpoints.id, endpointId))
      .run()
    if (updated.changes === 0) return
    tx.insert(webhookDeliveries)
      .values({ endpointId, event, status, error, attempts, deliveredAt: now })
      .run()
    const newest = tx
      .select({ id: webhookDeliveries.id })
      .from(webhookDeliveries)
      .where(eq(webhookDeliveries.endpointId, endpointId))
      .orderBy(desc(webhookDeliveries.id))
      .limit(WEBHOOK_DELIVERY_HISTORY_LIMIT)
    tx.delete(webhookDeliveries)
      .where(
        and(
          eq(webhookDeliveries.endpointId, endpointId),
          notInArray(webhookDeliveries.id, newest),
        ),
      )
      .run()
  })
}

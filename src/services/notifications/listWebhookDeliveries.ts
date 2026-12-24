import { getDb, webhookDeliveries, webhookEndpoints } from '@/lib/db'
import type { WebhookDeliveryRow } from '@/types/notifications'
import { desc, eq } from 'drizzle-orm'

/** The stored deliveries of an endpoint, newest first; null when it is gone. */
export function listWebhookDeliveries(
  endpointId: number,
): WebhookDeliveryRow[] | null {
  const db = getDb()
  const endpoint = db
    .select({ id: webhookEndpoints.id })
    .from(webhookEndpoints)
    .where(eq(webhookEndpoints.id, endpointId))
    .get()
  if (!endpoint) return null
  return db
    .select()
    .from(webhookDeliveries)
    .where(eq(webhookDeliveries.endpointId, endpointId))
    .orderBy(desc(webhookDeliveries.id))
    .all()
}

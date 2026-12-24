import { getDb, webhookEndpoints } from '@/lib/db'
import { eq } from 'drizzle-orm'

/**
 * Deletes a webhook endpoint by id. Returns whether there was one.
 */
export function deleteWebhookEndpoint(id: number): boolean {
  const db = getDb()
  return (
    db.delete(webhookEndpoints).where(eq(webhookEndpoints.id, id)).run()
      .changes > 0
  )
}

import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { webhookEndpoints } from './webhook-endpoints'

/**
 * The latest deliveries of each webhook endpoint, one row per event after its
 * retries. `status` is the last HTTP status, or `error` when no answer came.
 * The payload is not kept.
 */
export const webhookDeliveries = sqliteTable(
  'webhook_deliveries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    endpointId: integer('endpoint_id')
      .notNull()
      .references(() => webhookEndpoints.id, { onDelete: 'cascade' }),
    event: text('event').notNull(),
    status: text('status').notNull(),
    error: text('error'),
    attempts: integer('attempts').notNull(),
    deliveredAt: integer('delivered_at', { mode: 'timestamp' }).notNull(),
  },
  (table) => [
    index('webhook_deliveries_endpoint_idx').on(table.endpointId, table.id),
  ],
)

import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

/**
 * The operator's own mail servers, by address. A source inside one of the
 * `addresses` (IPs or CIDR ranges) is shown under `name` instead of what the
 * sender catalog would say.
 */
export const ownSenders = sqliteTable('own_senders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  addresses: text('addresses', { mode: 'json' }).$type<string[]>().notNull(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

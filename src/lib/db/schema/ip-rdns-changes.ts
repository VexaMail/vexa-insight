import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { fcrdnsStatusEnum } from './fcrdnsStatusEnum'

/**
 * One row each time a completed reverse DNS check of a sending address
 * differs from the previous completed one: its PTR name, its forward
 * confirmation, or both. The first check of an address is a baseline and
 * writes nothing; failed lookups never write here.
 */
export const ipRdnsChanges = sqliteTable(
  'ip_rdns_changes',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    ip: text('ip').notNull(),
    previousHostname: text('previous_hostname'),
    hostname: text('hostname'),
    previousFcrdnsStatus: text('previous_fcrdns_status', {
      enum: fcrdnsStatusEnum,
    }),
    fcrdnsStatus: text('fcrdns_status', { enum: fcrdnsStatusEnum }).notNull(),
    observedAt: integer('observed_at').notNull(),
  },
  (table) => [index('ip_rdns_changes_ip_idx').on(table.ip, table.observedAt)],
)

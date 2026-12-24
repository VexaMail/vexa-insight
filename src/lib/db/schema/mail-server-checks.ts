import type { MailServerCheck } from '@/types/mail-servers'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { domains } from './domain'

/**
 * The last connection test of each domain's mail servers. It shows how they
 * answer, not that mail is delivered. `checkedAt` is unix seconds.
 */
export const mailServerChecks = sqliteTable('mail_server_checks', {
  domainId: integer('domain_id')
    .primaryKey()
    .references(() => domains.id, { onDelete: 'cascade' }),
  checkedAt: integer('checked_at').notNull(),
  servers: text('servers', { mode: 'json' })
    .$type<MailServerCheck[]>()
    .notNull(),
  skipped: integer('skipped').notNull(),
})

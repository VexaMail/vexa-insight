import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { imapAccounts } from './imap-accounts'

/**
 * Report mail that was downloaded in full but held no report this app version
 * can read. It stays in its mailbox and is not downloaded again until another
 * version runs or a full rescan clears the row.
 */
export const unparsedMessages = sqliteTable(
  'unparsed_messages',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    imapAccountId: integer('imap_account_id')
      .notNull()
      .references(() => imapAccounts.id, { onDelete: 'cascade' }),
    messageId: text('message_id').notNull(),
    appVersion: text('app_version').notNull(),
    seenAt: integer('seen_at', { mode: 'timestamp' }).notNull(),
  },
  (t) => [
    unique('unparsed_messages_imap_message_idx').on(
      t.imapAccountId,
      t.messageId,
    ),
  ],
)

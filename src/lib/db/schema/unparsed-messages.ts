import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'
import { imapAccounts } from './imap-accounts'

/**
 * Report mail that was downloaded in full but held no report this app version
 * can read. It stays in its mailbox and is not downloaded again until another
 * version runs or a full rescan clears the row. Its attachments are kept in
 * `unparsed_message_parts`, so a later version can read them even when the
 * mail is gone.
 */
export const unparsedMessages = sqliteTable(
  'unparsed_messages',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    imapAccountId: integer('imap_account_id')
      .notNull()
      .references(() => imapAccounts.id, { onDelete: 'cascade' }),
    messageId: text('message_id').notNull(),
    /** The last version that tried; empty when the next poll must retry. */
    appVersion: text('app_version').notNull(),
    /** When it was first found to be unreadable. */
    seenAt: integer('seen_at', { mode: 'timestamp' }).notNull(),
    subject: text('subject'),
    emailDate: text('email_date'),
    /** The MIME structure as JSON, which parsing the parts again needs. */
    bodyStructure: text('body_structure'),
  },
  (t) => [
    unique('unparsed_messages_imap_message_idx').on(
      t.imapAccountId,
      t.messageId,
    ),
  ],
)

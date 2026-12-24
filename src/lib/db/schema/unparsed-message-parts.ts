import {
  blob,
  integer,
  sqliteTable,
  text,
  unique,
} from 'drizzle-orm/sqlite-core'
import { unparsedMessages } from './unparsed-messages'

/** The downloaded attachments of a mail that could not be read. */
export const unparsedMessageParts = sqliteTable(
  'unparsed_message_parts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    unparsedMessageId: integer('unparsed_message_id')
      .notNull()
      .references(() => unparsedMessages.id, { onDelete: 'cascade' }),
    partId: text('part_id').notNull(),
    content: blob('content', { mode: 'buffer' }).notNull(),
  },
  (t) => [
    unique('unparsed_message_parts_message_part_idx').on(
      t.unparsedMessageId,
      t.partId,
    ),
  ],
)

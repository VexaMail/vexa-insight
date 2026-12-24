import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'

/**
 * The silences already announced: which domain, which receiver (empty for all
 * of them) and the last report before it. A later silence of the same receiver
 * follows another report, so it is announced again.
 */
export const silenceNotices = sqliteTable(
  'silence_notices',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    domainName: text('domain_name').notNull(),
    orgName: text('org_name').notNull().default(''),
    lastReport: integer('last_report').notNull(),
    announcedAt: integer('announced_at').notNull(),
  },
  (t) => [
    unique('silence_notices_silence_idx').on(
      t.domainName,
      t.orgName,
      t.lastReport,
    ),
  ],
)

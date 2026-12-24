import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'

/**
 * One aggregate report as received. Receivers choose their own report ids, so
 * the key is the id together with the sender, the domain and the period.
 */
export const rawReports = sqliteTable(
  'raw_reports',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    reportId: text('report_id').notNull(),
    orgName: text('org_name').notNull(),
    /** Domain of `policy_published`, lower case without a trailing dot. */
    policyDomain: text('policy_domain').notNull().default(''),
    beginDate: integer('begin_date').notNull(),
    endDate: integer('end_date').notNull(),
    rawXml: text('raw_xml').notNull(),
    sourceEmail: text('source_email'),
    sourceMessageId: text('source_message_id'),
    ingestedAt: integer('ingested_at', { mode: 'timestamp' }).notNull(),
    /**
     * Set only by the demo seeder. `wipeDemoData` deletes on this and nothing
     * else: it used to match `report_id LIKE 'demo-%'`, and a report id is
     * written by the reporting organisation, so a genuine report whose id began
     * `demo-` was deleted along with the synthetic ones.
     */
    isDemo: integer('is_demo', { mode: 'boolean' }).notNull().default(false),
  },
  (t) => [
    unique('raw_reports_identity_idx').on(
      t.reportId,
      t.orgName,
      t.policyDomain,
      t.beginDate,
      t.endDate,
    ),
  ],
)

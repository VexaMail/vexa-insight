import type { DiagnosticsFindingSeverity } from '@/types/diagnostics'
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { domains } from './domain'

/**
 * Each time a protocol check of a domain came out better or worse than in the
 * last complete DNS run: the proof that a fix worked, or that one came undone.
 */
export const diagnosticsChanges = sqliteTable(
  'diagnostics_changes',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    domainId: integer('domain_id')
      .notNull()
      .references(() => domains.id, { onDelete: 'cascade' }),
    /** Protocol name, e.g. "DKIM". */
    protocol: text('protocol').notNull(),
    fromSeverity: text('from_severity')
      .$type<DiagnosticsFindingSeverity>()
      .notNull(),
    fromState: text('from_state').notNull(),
    toSeverity: text('to_severity')
      .$type<DiagnosticsFindingSeverity>()
      .notNull(),
    toState: text('to_state').notNull(),
    /** Unix seconds of the run that saw the change. */
    checkedAt: integer('checked_at').notNull(),
  },
  (t) => [index('diagnostics_changes_domain_idx').on(t.domainId, t.checkedAt)],
)

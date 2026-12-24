import type { AlertMatch } from '@/types/alerts'
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { alertRules } from './alert-rules'

/**
 * The latest firings of each alert rule with what they fired for. A rule also
 * reads them, to announce an address only once or a domain once per window.
 */
export const alertFirings = sqliteTable(
  'alert_firings',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    ruleId: integer('rule_id')
      .notNull()
      .references(() => alertRules.id, { onDelete: 'cascade' }),
    /** Unix seconds. */
    firedAt: integer('fired_at').notNull(),
    matches: text('matches', { mode: 'json' }).$type<AlertMatch[]>().notNull(),
  },
  (table) => [index('alert_firings_rule_idx').on(table.ruleId, table.id)],
)

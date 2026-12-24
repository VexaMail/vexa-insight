import { alertFirings, alertRules, getDb } from '@/lib/db'
import type { AlertFiring } from '@/types/alerts'
import { desc, eq } from 'drizzle-orm'

/** The stored firings of a rule, newest first; null when the rule is gone. */
export function listAlertFirings(ruleId: number): AlertFiring[] | null {
  const db = getDb()
  const rule = db
    .select({ id: alertRules.id })
    .from(alertRules)
    .where(eq(alertRules.id, ruleId))
    .get()
  if (!rule) return null
  return db
    .select({
      id: alertFirings.id,
      firedAt: alertFirings.firedAt,
      matches: alertFirings.matches,
    })
    .from(alertFirings)
    .where(eq(alertFirings.ruleId, ruleId))
    .orderBy(desc(alertFirings.id))
    .all()
}

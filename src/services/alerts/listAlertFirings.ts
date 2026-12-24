import { alertFirings, getDb } from '@/lib/db'
import type { AlertFiring } from '@/types/alerts'
import { desc, eq } from 'drizzle-orm'

/** The stored firings of a rule, newest first. */
export function listAlertFirings(ruleId: number): AlertFiring[] {
  return getDb()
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

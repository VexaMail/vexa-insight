import { ALERT_FIRING_HISTORY_LIMIT } from '@/constants/alerts'
import { alertFirings, alertRules, getDb } from '@/lib/db'
import type { AlertMatch } from '@/types/alerts'
import { and, desc, eq, notInArray } from 'drizzle-orm'

/** Stores a firing as the rule's last one and in its bounded history. */
export function recordAlertFiring(
  ruleId: number,
  matches: AlertMatch[],
  firedAt: number,
): void {
  getDb().transaction((tx) => {
    const updated = tx
      .update(alertRules)
      .set({ lastFiredAt: firedAt })
      .where(eq(alertRules.id, ruleId))
      .run()
    if (updated.changes === 0) return
    tx.insert(alertFirings).values({ ruleId, firedAt, matches }).run()
    const newest = tx
      .select({ id: alertFirings.id })
      .from(alertFirings)
      .where(eq(alertFirings.ruleId, ruleId))
      .orderBy(desc(alertFirings.id))
      .limit(ALERT_FIRING_HISTORY_LIMIT)
    tx.delete(alertFirings)
      .where(
        and(
          eq(alertFirings.ruleId, ruleId),
          notInArray(alertFirings.id, newest),
        ),
      )
      .run()
  })
}

import { getAllowedDomainNames } from '@/services/auth'
import type { AlertFiring } from '@/types/alerts'
import { listAlertFirings } from './listAlertFirings'
import { listVisibleAlertRules } from './listVisibleAlertRules'

/**
 * The firings of a rule with only the domains the caller may see, newest first;
 * null when the rule is gone or not theirs to see.
 */
export async function listVisibleAlertFirings(
  ruleId: number,
): Promise<AlertFiring[] | null> {
  const rules = await listVisibleAlertRules()
  if (!rules.some(({ id }) => id === ruleId)) return null
  const firings = listAlertFirings(ruleId)
  const allowed = await getAllowedDomainNames()
  if (allowed === null) return firings
  return firings
    .map((firing) => ({
      ...firing,
      matches: firing.matches.filter(({ domain }) => allowed.has(domain)),
    }))
    .filter(({ matches }) => matches.length > 0)
}

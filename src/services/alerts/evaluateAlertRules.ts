import { stampAlertCondition } from '@/utils/alerts'
import { dispatchAlertFiring } from './dispatchAlertFiring'
import { findComplianceMatches } from './findComplianceMatches'
import { findNewSourceMatches } from './findNewSourceMatches'
import { listAlertRules } from './listAlertRules'
import { recordAlertFiring } from './recordAlertFiring'

/**
 * Checks every enabled rule, stores what it fired for and dispatches its
 * webhook event. Returns the ids of the rules that fired.
 */
export async function evaluateAlertRules(
  nowMs = Date.now(),
): Promise<number[]> {
  const now = Math.floor(nowMs / 1000)
  const fired: number[] = []
  for (const rule of await listAlertRules()) {
    if (!rule.enabled) continue
    const matches =
      rule.kind === 'new_source'
        ? await findNewSourceMatches(rule, now)
        : await findComplianceMatches(rule, now)
    if (matches.length === 0) continue
    recordAlertFiring(rule.id, stampAlertCondition(rule, matches), now)
    dispatchAlertFiring(rule, matches)
    fired.push(rule.id)
  }
  return fired
}

import type { AlertRule } from '@/types/alerts'
import { alertCondition } from '@/utils/alerts'
import { DAY_SECONDS } from '@/utils/dates'
import { listAlertFirings } from './listAlertFirings'

/**
 * Domains a compliance rule already fired for less than one window ago, under
 * the condition it has now: an edited rule starts afresh.
 */
export function getRecentlyFiredDomains(
  rule: AlertRule,
  now: number,
): Set<string> {
  const since = now - rule.windowDays * DAY_SECONDS
  const current = alertCondition(rule)
  const fired = new Set<string>()
  for (const { firedAt, matches } of listAlertFirings(rule.id)) {
    if (firedAt <= since) continue
    for (const match of matches) {
      // An address is from when the rule was a new-source one.
      if ('ip' in match) continue
      if ((match.condition ?? current) === current) fired.add(match.domain)
    }
  }
  return fired
}

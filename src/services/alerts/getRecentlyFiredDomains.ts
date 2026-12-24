import type { AlertRule } from '@/types/alerts'
import { DAY_SECONDS } from '@/utils/dates'
import { listAlertFirings } from './listAlertFirings'

/** Domains a compliance rule already fired for less than one window ago. */
export function getRecentlyFiredDomains(
  rule: AlertRule,
  now: number,
): Set<string> {
  const since = now - rule.windowDays * DAY_SECONDS
  const fired = new Set<string>()
  for (const { firedAt, matches } of listAlertFirings(rule.id)) {
    if (firedAt <= since) continue
    for (const match of matches) {
      // An address is from when the rule was a new-source one.
      if (!('ip' in match)) fired.add(match.domain)
    }
  }
  return fired
}

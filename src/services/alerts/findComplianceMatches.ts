import type { AlertRule, ComplianceMatch } from '@/types/alerts'
import { matchAlertRule } from '@/utils/alerts'
import { DAY_SECONDS } from '@/utils/dates'
import { getDomainComplianceTotals } from './getDomainComplianceTotals'
import { getRecentlyFiredDomains } from './getRecentlyFiredDomains'

/**
 * Domains a compliance rule fires for, without the ones it already fired for
 * within a window: each domain has its own pause, so one never mutes another.
 */
export async function findComplianceMatches(
  rule: AlertRule,
  now: number,
): Promise<ComplianceMatch[]> {
  const window = rule.windowDays * DAY_SECONDS
  const matches = matchAlertRule(
    rule,
    await getDomainComplianceTotals(now - window, now),
    await getDomainComplianceTotals(now - 2 * window, now - window),
  )
  if (matches.length === 0) return []
  const recent = getRecentlyFiredDomains(rule, now)
  return matches.filter(({ domain }) => !recent.has(domain))
}

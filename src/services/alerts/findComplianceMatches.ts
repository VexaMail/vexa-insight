import type { AlertRule, ComplianceMatch } from '@/types/alerts'
import { matchAlertRule } from '@/utils/alerts'
import { DAY_SECONDS } from '@/utils/dates'
import { getDomainComplianceTotals } from './getDomainComplianceTotals'

/** Domains a compliance rule fires for; none within a window of its last firing. */
export async function findComplianceMatches(
  rule: AlertRule,
  now: number,
): Promise<ComplianceMatch[]> {
  const window = rule.windowDays * DAY_SECONDS
  if (rule.lastFiredAt !== null && now - rule.lastFiredAt < window) return []
  return matchAlertRule(
    rule,
    await getDomainComplianceTotals(now - window, now),
    await getDomainComplianceTotals(now - 2 * window, now - window),
  )
}

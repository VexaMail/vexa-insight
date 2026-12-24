import { MAX_WEBHOOK_LIST_ITEMS } from '@/constants/notifications'
import { getSenderClassifier } from '@/services/senders'
import { getTrustedSourceIps } from '@/services/source-reviews'
import { newSourcesSince } from '@/services/timeline'
import type { AlertRule, NewSourceMatch } from '@/types/alerts'
import { complianceRate, newSourceKey } from '@/utils/alerts'
import { DAY_SECONDS, toIsoDayFromUnixSeconds } from '@/utils/dates'
import { getFiredSourceKeys } from './getFiredSourceKeys'
import { getNewSources } from './getNewSources'

/**
 * Addresses a new-source rule has not announced yet, without the operator's own
 * servers and the ones marked legitimate or a forwarder. Whoever forges a
 * domain decides how many addresses show up, so one firing takes the busiest
 * and leaves the rest to the next check.
 */
export async function findNewSourceMatches(
  rule: AlertRule,
  now: number,
): Promise<NewSourceMatch[]> {
  const since = newSourcesSince(now - rule.windowDays * DAY_SECONDS)
  const rows = await getNewSources(since, rule.minMessages, rule.domainName)
  if (rows.length === 0) return []
  const fired = getFiredSourceKeys(rule.id)
  const classify = await getSenderClassifier()
  const trusted = new Map<string, Set<string>>()
  for (const domain of new Set(rows.map((row) => row.domain))) {
    trusted.set(domain, await getTrustedSourceIps(domain))
  }
  return rows
    .filter(
      ({ domain, ip }) =>
        !fired.has(newSourceKey(domain, ip)) &&
        trusted.get(domain)?.has(ip) !== true &&
        classify({ ip })?.category !== 'own-server',
    )
    .slice(0, MAX_WEBHOOK_LIST_ITEMS)
    .map((row) => ({
      domain: row.domain,
      ip: row.ip,
      firstReportDate: toIsoDayFromUnixSeconds(row.firstReport),
      messages: row.total,
      currentRate: complianceRate(row),
    }))
}

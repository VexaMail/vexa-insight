import { NEW_SOURCE_MIN_WINDOW_DAYS } from '@/constants/alerts'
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
 * servers and the ones marked legitimate or a forwarder. The list has no limit:
 * an address left for the next check could be past the window by then.
 */
export async function findNewSourceMatches(
  rule: AlertRule,
  now: number,
): Promise<NewSourceMatch[]> {
  const days = Math.max(rule.windowDays, NEW_SOURCE_MIN_WINDOW_DAYS)
  const since = newSourcesSince(now - days * DAY_SECONDS)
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
    .map((row) => ({
      domain: row.domain,
      ip: row.ip,
      firstReportDate: toIsoDayFromUnixSeconds(row.firstReport),
      messages: row.total,
      currentRate: complianceRate(row),
    }))
}

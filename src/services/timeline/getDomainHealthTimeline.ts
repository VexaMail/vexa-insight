import { listDnsHistory } from '@/services/dns-history'
import { listDomainIssueEvents } from '@/services/issues'
import { listSourceReviews } from '@/services/source-reviews'
import type { DomainHealthTimeline, TimelineEvent } from '@/types/timeline'
import { getCutoffUnixSecondsFromDays } from '@/utils/dates'
import {
  dnsChangeToTimelineEvent,
  issueEventToTimelineEvent,
} from '@/utils/timeline'
import { getComplianceDays } from './getComplianceDays'
import { getDiagnosticsChangeEvents } from './getDiagnosticsChangeEvents'
import { getNewSourceEvents } from './getNewSourceEvents'

/**
 * A domain's daily DMARC results with what changed around them: DNS record
 * changes, checks that came out better or worse, sources seen for the first
 * time, operator verdicts and issue actions, so a drop can be read next to its
 * likely cause.
 */
export async function getDomainHealthTimeline(
  domainName: string,
  days: number,
  nowMs = Date.now(),
): Promise<DomainHealthTimeline> {
  const since = getCutoffUnixSecondsFromDays(new Date(nowMs), days) ?? 0
  const [compliance, dns, checks, newSources, reviews, actions] =
    await Promise.all([
      getComplianceDays(domainName, since),
      listDnsHistory(domainName),
      getDiagnosticsChangeEvents(domainName, since),
      getNewSourceEvents(domainName, since),
      listSourceReviews({ domainName }),
      listDomainIssueEvents(domainName),
    ])
  const events: TimelineEvent[] = [
    ...dns.map((entry) => dnsChangeToTimelineEvent(entry, domainName)),
    ...checks,
    ...newSources,
    ...reviews.map((review) => ({
      at: review.reviewedAt,
      kind: 'source_review' as const,
      title: `Source marked ${review.verdict}`,
      detail: review.note ? `${review.ip}: ${review.note}` : review.ip,
      href: `/ips/${encodeURIComponent(review.ip)}`,
    })),
    ...actions.map(issueEventToTimelineEvent),
  ]
  return {
    domain: domainName,
    days: compliance,
    events: events
      .filter((event) => event.at >= since)
      .sort((a, b) => b.at - a.at),
  }
}

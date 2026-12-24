import type { IpRelatedDomainRow } from '@/types/IpRelatedDomainRow'
import type { IpDomainAggregateRow } from '@/types/ips'

/** Normalises the aggregate row of getIpDomains into the UI shape. */
export function toIpRelatedDomainRow(
  row: IpDomainAggregateRow,
): IpRelatedDomainRow {
  return {
    domainId: row.domainId,
    domain: row.domain,
    messageCount: row.messageCount,
    firstSeenAt: row.firstSeenAt ? row.firstSeenAt : null,
    lastSeenAt: row.lastSeenAt ? row.lastSeenAt : null,
  }
}

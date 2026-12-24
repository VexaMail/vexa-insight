import { dnsSnapshots, getDb } from '@/lib/db'
import {
  forgetDomainDnsRun,
  getDomainDnsRecords,
  trackDnsLookupFailures,
} from '@/services/diagnostics'
import { fireAndForgetDispatch } from '@/services/notifications'
import type { DnsRecordChange, DnsSnapshotSource } from '@/types/dns-history'
import {
  diffTrackedDnsRecords,
  flattenTrackedDnsRecords,
  isTrackedRecordUnknown,
} from '@/utils/dns-history'
import { getLatestDnsRecords } from './getLatestDnsRecords'

/**
 * Looks the domain up live, stores every record that differs from the last stored
 * value, and announces `dns.record_changed` for each one that had a previous
 * value. The first snapshot of a domain is a baseline and announces nothing. A
 * record whose lookup failed keeps its last value: no answer is not a removal.
 */
export async function recordDnsSnapshot(
  domainName: string,
  source: DnsSnapshotSource,
  nowMs = Date.now(),
): Promise<DnsRecordChange[]> {
  forgetDomainDnsRun(domainName)
  const { value: dns, failedHosts } = await trackDnsLookupFailures(async () =>
    getDomainDnsRecords(domainName),
  )
  const changes = diffTrackedDnsRecords(
    await getLatestDnsRecords(domainName),
    flattenTrackedDnsRecords(dns),
  ).filter((change) => !isTrackedRecordUnknown(change, domainName, failedHosts))
  if (changes.length === 0) return []
  const observedAt = Math.floor(nowMs / 1000)
  await getDb()
    .insert(dnsSnapshots)
    .values(
      changes.map((change) => ({
        domainName,
        recordKind: change.recordKind,
        value: change.current,
        observedAt,
        source,
      })),
    )
  for (const change of changes) {
    if (change.previous === undefined) continue
    fireAndForgetDispatch('dns.record_changed', {
      domain: domainName,
      record: change.recordKind,
      previous: change.previous,
      current: change.current,
    })
  }
  return changes
}

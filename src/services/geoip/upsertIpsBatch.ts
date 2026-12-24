import { SQL_BATCH_ROWS, toBatches } from '@/utils/batches'
import { normalizeIp } from '@/utils/geoip'
import { getGeoip } from './getGeoip'
import { upsertDistinctIps } from './upsertDistinctIps'

/**
 * Upserts many IPs in a handful of set-based statements and returns a
 * value -> id map for the caller to join events against.
 *
 * This replaces the per-IP `await upsertIp(ip)` loop that ran one SELECT plus
 * one INSERT/UPDATE per address. For a report with N unique senders that was
 * 2N sequential round-trips; here it is one pending-lookup insert, one existing
 * lookup, one new-row insert, and one fresh-row touch, plus an individual
 * refresh only for the rare stale rows (location older than 30 days).
 *
 * They run for every thousand addresses, since a statement takes a limited
 * number of values.
 *
 * Behavior matches `upsertIp`: new rows get a geoip country and seed
 * timestamps, stale rows re-resolve the country, fresh rows only bump
 * lastSeenAt, and every IP is scheduled for background hostname enrichment.
 */
export async function upsertIpsBatch(
  ips: readonly string[],
): Promise<Map<string, number>> {
  const geoip = await getGeoip()
  const normalized = [...new Set(ips.map(normalizeIp).filter(Boolean))]
  const ids = new Map<string, number>()
  for (const batch of toBatches(normalized, SQL_BATCH_ROWS)) {
    await upsertDistinctIps(geoip, batch, ids)
  }
  return ids
}

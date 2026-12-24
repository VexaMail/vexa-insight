import { getDb, ipAddresses } from '@/lib/db'
import type { GeoipLookup, InsertedIpRow } from '@/types/geoip'
import { lookupCountryCode } from './lookupCountryCode'
import { newIpRow } from './newIpRow'

/**
 * Inserts unseen addresses in one statement and returns their ids, also of the
 * ones another ingest inserted since they were looked up.
 */
export async function insertNewIpRows(
  geoip: GeoipLookup,
  ips: string[],
  now: Date,
): Promise<InsertedIpRow[]> {
  if (ips.length === 0) return []
  return getDb()
    .insert(ipAddresses)
    .values(ips.map((ip) => newIpRow(ip, lookupCountryCode(geoip, ip), now)))
    .onConflictDoUpdate({ target: ipAddresses.ip, set: { lastSeenAt: now } })
    .returning({ id: ipAddresses.id, ip: ipAddresses.ip })
}

import { getDb, ipAddresses } from '@/lib/db'
import type { GeoipLookup } from '@/types/geoip'
import { inArray } from 'drizzle-orm'
import { insertNewIpRows } from './insertNewIpRows'
import { insertPendingLookups } from './insertPendingLookups'
import { lookupCountryCode } from './lookupCountryCode'
import { needsLocationLookup } from './needsLocationLookup'
import { touchIpsLastSeen } from './touchIpsLastSeen'
import { updateIpLocation } from './updateIpLocation'

/**
 * Upserts distinct, normalized addresses, few enough for one statement, and
 * adds the id of each to `ids`.
 */
export async function upsertDistinctIps(
  geoip: GeoipLookup,
  ips: string[],
  ids: Map<string, number>,
): Promise<void> {
  await insertPendingLookups(ips)

  const now = new Date()
  const existingRows = await getDb()
    .select()
    .from(ipAddresses)
    .where(inArray(ipAddresses.ip, ips))
  const existingIps = new Set(existingRows.map((row) => row.ip))

  const newIps = ips.filter((ip) => !existingIps.has(ip))
  for (const row of await insertNewIpRows(geoip, newIps, now)) {
    ids.set(row.ip, row.id)
  }

  const freshIds: number[] = []
  for (const row of existingRows) {
    ids.set(row.ip, row.id)
    if (!needsLocationLookup(geoip, row.locationLastUpdate, now)) {
      freshIds.push(row.id)
      continue
    }
    await updateIpLocation(row.id, lookupCountryCode(geoip, row.ip), now)
  }

  await touchIpsLastSeen(freshIds, now)
}

import { getDb, ipAddresses } from '@/lib/db'
import { asc, eq, isNull, lt, or } from 'drizzle-orm'
import { getGeoip } from './getGeoip'
import { THIRTY_DAYS_MS } from './thirtyDaysMs'

/**
 * Looks up again up to `batchSize` addresses without a country or last looked
 * up over 30 days ago, the ones waiting longest first, so that repeated calls
 * reach them all. Without a GeoIP database it changes nothing.
 */
export async function refreshIpAddresses(batchSize: number = 500) {
  const db = getDb()
  const geoip = await getGeoip()
  if (geoip.hasNoData) {
    return { processed: 0, updated: 0, skipped: 0, errors: 0 }
  }
  const thirtyDaysAgo = new Date(Date.now() - THIRTY_DAYS_MS)

  // Select IPs that are missing country code, locationLastUpdate, or are older than 30 days
  const staleIps = await db
    .select()
    .from(ipAddresses)
    .where(
      or(
        isNull(ipAddresses.countryCode),
        isNull(ipAddresses.locationLastUpdate),
        lt(ipAddresses.locationLastUpdate, thirtyDaysAgo),
      ),
    )
    .orderBy(asc(ipAddresses.locationLastUpdate), asc(ipAddresses.id))
    .limit(batchSize)

  let updated = 0
  const skipped = 0
  let errors = 0

  for (const ipRecord of staleIps) {
    try {
      const now = new Date()
      // Only do a lookup if it is fresh in the data or missing
      const lookupResult = geoip.lookup(ipRecord.ip)
      const countryCode = lookupResult?.country || null

      await db
        .update(ipAddresses)
        .set({
          countryCode,
          locationLastUpdate: now,
          updatedAt: now,
        })
        .where(eq(ipAddresses.id, ipRecord.id))

      updated++
    } catch (e) {
      errors++
      console.error(`Error refreshing IP ${ipRecord.ip}:`, e)
    }
  }

  return { processed: staleIps.length, updated, skipped, errors }
}

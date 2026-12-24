import { getDb, ipAddresses } from '@/lib/db'
import { eq, isNull } from 'drizzle-orm'
import { getGeoip } from './getGeoip'
import { lookupCountryCode } from './lookupCountryCode'

/**
 * Looks up again every address stored without a country, such as the ones seen
 * before the first database was downloaded. Ingestion would leave them alone
 * for 30 days. Returns how many got one.
 */
export async function resolveUnknownCountries(): Promise<number> {
  const db = getDb()
  const geoip = await getGeoip()
  const now = new Date()
  const found = db
    .select({ id: ipAddresses.id, ip: ipAddresses.ip })
    .from(ipAddresses)
    .where(isNull(ipAddresses.countryCode))
    .all()
    .flatMap(({ id, ip }) => {
      const countryCode = lookupCountryCode(geoip, ip)
      return countryCode === null ? [] : [{ id, countryCode }]
    })
  db.transaction((tx) => {
    for (const { id, countryCode } of found) {
      tx.update(ipAddresses)
        .set({ countryCode, locationLastUpdate: now, updatedAt: now })
        .where(eq(ipAddresses.id, id))
        .run()
    }
  })
  return found.length
}

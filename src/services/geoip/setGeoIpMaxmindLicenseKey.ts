import { appSettings, getDb } from '@/lib/db'
import { encryptSecret } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'
import { eq } from 'drizzle-orm'

/**
 * Stores the MaxMind license key, encrypted, on the app settings row. Returns
 * false when no settings row exists (nothing was updated). Throws without a
 * SECRET_KEY, because the alternative is to store the license key in clear.
 */
export async function setGeoIpMaxmindLicenseKey(
  licenseKey: string,
): Promise<boolean> {
  const db = getDb()
  const settingsResult = await db.select().from(appSettings).limit(1)
  const settings = settingsResult[0]
  if (!settings) {
    return false
  }

  await db
    .update(appSettings)
    .set({
      geoipMaxmindLicenseKey: encryptSecret(
        licenseKey.trim(),
        resolveSecretKey() ?? '',
      ),
      updatedAt: new Date(),
    })
    .where(eq(appSettings.id, settings.id))

  return true
}

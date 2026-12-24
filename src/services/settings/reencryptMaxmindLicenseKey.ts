import { appSettings, getDb } from '@/lib/db'
import { decryptSecret, encryptSecret, isEncrypted } from '@/services/crypto'
import { SETTINGS_ID } from '@/services/settings-store'
import { eq } from 'drizzle-orm'

/** Moves the MaxMind license key onto a new instance key. Returns 1 if it moved. */
export function reencryptMaxmindLicenseKey(
  oldSecretKey: string,
  newSecretKey: string,
): number {
  const db = getDb()
  const isSettingsRow = eq(appSettings.id, SETTINGS_ID)
  const stored = db
    .select({ licenseKey: appSettings.geoipMaxmindLicenseKey })
    .from(appSettings)
    .where(isSettingsRow)
    .get()?.licenseKey
  if (!stored || !isEncrypted(stored)) return 0
  const licenseKey = decryptSecret(stored, oldSecretKey)
  db.update(appSettings)
    .set({ geoipMaxmindLicenseKey: encryptSecret(licenseKey, newSecretKey) })
    .where(isSettingsRow)
    .run()
  return 1
}

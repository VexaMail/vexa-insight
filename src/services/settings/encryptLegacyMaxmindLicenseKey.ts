import {
  appSettings,
  finishDatabaseRewrite,
  getDb,
  requestDatabaseRewrite,
} from '@/lib/db'
import { encryptSecret, isEncrypted } from '@/services/crypto'
import { resolveSecretKey, SETTINGS_ID } from '@/services/settings-store'
import { eq } from 'drizzle-orm'

/**
 * Encrypts a MaxMind license key stored in clear by an earlier release, then
 * rewrites the database file so the old value does not stay in its free space.
 * Does nothing without a key or without such a value. Returns 1 if it did.
 */
export function encryptLegacyMaxmindLicenseKey(): number {
  const secretKey = resolveSecretKey()
  if (!secretKey) return 0
  const encrypted = getDb().transaction((tx) => {
    const isSettingsRow = eq(appSettings.id, SETTINGS_ID)
    const stored = tx
      .select({ licenseKey: appSettings.geoipMaxmindLicenseKey })
      .from(appSettings)
      .where(isSettingsRow)
      .get()?.licenseKey
    if (!stored || isEncrypted(stored)) return 0
    tx.update(appSettings)
      .set({ geoipMaxmindLicenseKey: encryptSecret(stored, secretKey) })
      .where(isSettingsRow)
      .run()
    requestDatabaseRewrite()
    return 1
  })
  if (encrypted > 0) finishDatabaseRewrite()
  return encrypted
}

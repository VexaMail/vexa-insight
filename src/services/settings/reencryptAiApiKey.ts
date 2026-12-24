import { appSettings, getDb } from '@/lib/db'
import { decryptApiKey, encryptApiKey } from '@/services/ai'
import { SETTINGS_ID } from '@/services/settings-store'
import { eq } from 'drizzle-orm'

/** Moves the AI provider key onto a new instance key. Returns 1 if it moved. */
export function reencryptAiApiKey(
  oldSecretKey: string,
  newSecretKey: string,
): number {
  const db = getDb()
  const settings = db
    .select({
      aiApiKeyEncrypted: appSettings.aiApiKeyEncrypted,
      aiApiKeyIv: appSettings.aiApiKeyIv,
    })
    .from(appSettings)
    .where(eq(appSettings.id, SETTINGS_ID))
    .get()
  if (!settings?.aiApiKeyEncrypted || !settings.aiApiKeyIv) return 0
  // A key that already fails to decrypt is past saving; re-encrypting the
  // failure would only replace one unreadable value with another.
  const plaintext = decryptApiKey(
    settings.aiApiKeyEncrypted,
    settings.aiApiKeyIv,
    oldSecretKey,
  )
  if (plaintext === null) return 0
  const { encrypted, iv } = encryptApiKey(plaintext, newSecretKey)
  db.update(appSettings)
    .set({ aiApiKeyEncrypted: encrypted, aiApiKeyIv: iv })
    .where(eq(appSettings.id, SETTINGS_ID))
    .run()
  return 1
}

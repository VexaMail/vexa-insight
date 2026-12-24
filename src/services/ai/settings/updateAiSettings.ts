import { appSettings, getDb } from '@/lib/db'
import { eq } from 'drizzle-orm'
import type { AIProviderId } from '../contracts'
import { encryptApiKey } from './encryptApiKey'
import { getAiSettings } from './getAiSettings'

/**
 * Writes AI provider settings to the database.
 * Encrypts the API key before storage.
 * Pass null for providerId to clear AI configuration.
 *
 * A stored key is only kept for the provider it was saved with. Returns false,
 * and writes nothing, when the provider has no stored key and none is given.
 */
export function updateAiSettings(
  providerId: AIProviderId | null,
  apiKey: string | null,
  secretKey: string,
  model?: string | null,
): boolean {
  const db = getDb()

  if (!providerId) {
    db.update(appSettings)
      .set({
        aiProviderId: null,
        aiApiKeyEncrypted: null,
        aiApiKeyIv: null,
        aiModel: null,
        updatedAt: new Date(),
      })
      .where(eq(appSettings.id, 1))
      .run()
    return true
  }

  const hasNewKey = apiKey !== null && apiKey.trim() !== ''
  const isSameProvider = getAiSettings()?.providerId === providerId
  if (!hasNewKey && !isSameProvider) return false

  const updates: Record<string, unknown> = {
    aiProviderId: providerId,
    updatedAt: new Date(),
  }
  // An omitted model stays as it is, unless it belongs to another provider.
  if (model !== undefined || !isSameProvider) updates['aiModel'] = model ?? null

  if (hasNewKey) {
    const { encrypted, iv } = encryptApiKey(apiKey, secretKey)
    updates['aiApiKeyEncrypted'] = encrypted
    updates['aiApiKeyIv'] = iv
  }

  db.update(appSettings).set(updates).where(eq(appSettings.id, 1)).run()
  return true
}

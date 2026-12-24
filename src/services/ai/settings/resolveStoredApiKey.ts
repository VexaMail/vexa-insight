import { getConfig } from '@/services/config'
import type { AIProviderId } from '../contracts'
import { decryptApiKey } from './decryptApiKey'
import { getAiSettings } from './getAiSettings'

/**
 * Reads and decrypts the API key stored for the given provider.
 * Returns empty string if that provider has no stored key.
 */
export function resolveStoredApiKey(providerId: AIProviderId): string {
  const settings = getAiSettings()
  if (settings?.providerId !== providerId) return ''

  const config = getConfig()
  return (
    decryptApiKey(
      settings.apiKeyEncrypted,
      settings.apiKeyIv,
      config.secretKey,
    ) ?? ''
  )
}

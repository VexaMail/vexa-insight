import type { AIProviderSettingsPublic } from '@/types/ai'

/** Stored AI settings before they load and after they are cleared. */
export const NO_AI_SETTINGS: AIProviderSettingsPublic = {
  providerId: null,
  apiKeyMasked: null,
  model: null,
  isConfigured: false,
}

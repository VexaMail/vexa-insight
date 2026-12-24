import type { AIProviderSettingsPublic } from '@/types/ai'

/** What the server knows about the AI provider, mirrored in the form. */
export type AiSettingsStoredState = {
  readonly settings: AIProviderSettingsPublic
  readonly setSettings: (settings: AIProviderSettingsPublic) => void
}

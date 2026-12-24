import type { AIProviderSettingsPublic } from '@/types/ai'

/** What the server knows about the AI provider, mirrored in the form. */
export type AiSettingsStoredState = {
  readonly settings: AIProviderSettingsPublic
  /** The stored settings could not be read, so nothing is known about them. */
  readonly loadFailed: boolean
  readonly setSettings: (settings: AIProviderSettingsPublic) => void
}

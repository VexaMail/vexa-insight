import { resolveStoredApiKey } from '@/services/ai'
import type { AIProviderId } from '@/types/ai'

/** The key typed into the form, or the one saved for this same provider. */
export function resolveModelsApiKey(
  providerId: AIProviderId,
  provided: string | undefined,
): string {
  return (provided?.trim() ?? '') || resolveStoredApiKey(providerId)
}

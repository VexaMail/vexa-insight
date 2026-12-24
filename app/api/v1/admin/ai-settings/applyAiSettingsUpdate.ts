import { getAiSettings, updateAiSettings } from '@/services/ai'
import { getConfig } from '@/services/config'
import type { NextResponse } from 'next/server'
import { validationErrorResponse } from '../ai-models/validationErrorResponse'
import type { AiSettingsUpdateInput } from './AiSettingsUpdateInput'
import { rejectInvalidApiKey } from './rejectInvalidApiKey'

/**
 * Saves the fields that were sent; an omitted provider means the stored one.
 * Returns a 400 when the update cannot be saved, else null.
 */
export async function applyAiSettingsUpdate(
  data: AiSettingsUpdateInput,
): Promise<NextResponse | null> {
  const { providerId = getAiSettings()?.providerId } = data
  if (providerId === undefined) {
    return validationErrorResponse('Choose an AI provider.')
  }

  const rejected = await rejectInvalidApiKey({ ...data, providerId })
  if (rejected) return rejected

  const saved = updateAiSettings(
    providerId,
    data.apiKey ?? null,
    getConfig().secretKey,
    data.model,
  )
  return saved
    ? null
    : validationErrorResponse('Enter an API key for this provider.')
}

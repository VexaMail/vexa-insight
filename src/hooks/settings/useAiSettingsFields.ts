'use client'

import type { AIProviderId, AIProviderSettingsPublic } from '@/types/ai'
import type {
  AiSettingsFieldHandlers,
  AiSettingsFormState,
} from '@/types/settings'
import type { Dispatch, SetStateAction } from 'react'
import { useCallback } from 'react'

/**
 * Field handlers of the AI settings form, one per editable field. The key and
 * the model belong to a provider, so choosing another one starts them again.
 */
export function useAiSettingsFields(
  setForm: Dispatch<SetStateAction<AiSettingsFormState>>,
  stored: AIProviderSettingsPublic,
): AiSettingsFieldHandlers {
  const handleProviderChange = useCallback(
    (providerId: AIProviderId | null) => {
      const model = providerId === stored.providerId ? stored.model : null
      setForm({ providerId, apiKey: '', model: model ?? '' })
    },
    [setForm, stored],
  )

  const handleApiKeyChange = useCallback(
    (value: string) => {
      setForm((prev) => ({ ...prev, apiKey: value }))
    },
    [setForm],
  )

  const handleModelChange = useCallback(
    (value: string) => {
      setForm((prev) => ({ ...prev, model: value }))
    },
    [setForm],
  )

  return { handleProviderChange, handleApiKeyChange, handleModelChange }
}

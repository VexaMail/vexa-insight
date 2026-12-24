'use client'

import { NO_AI_SETTINGS } from '@/constants/settings'
import type {
  AiSettingsFormState,
  AiSettingsStoredState,
} from '@/types/settings'
import type { Dispatch, SetStateAction } from 'react'
import { useCallback, useState } from 'react'
import { useAiSettingsLoader } from './useAiSettingsLoader'

/** Loads the stored provider settings into the form and tracks their state. */
export function useAiSettingsStored(
  apiKey: string,
  setForm: Dispatch<SetStateAction<AiSettingsFormState>>,
): AiSettingsStoredState {
  const [settings, setSettings] = useState(NO_AI_SETTINGS)

  useAiSettingsLoader(
    apiKey,
    useCallback(
      (data) => {
        setForm((prev) => ({
          ...prev,
          providerId: data.providerId,
          model: data.model ?? '',
        }))
        setSettings(data)
      },
      [setForm],
    ),
  )

  return { settings, setSettings }
}

'use client'

import { NO_AI_SETTINGS } from '@/constants/settings'
import type { AIProviderSettingsPublic } from '@/types/ai'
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
  const [settings, setKnownSettings] = useState(NO_AI_SETTINGS)
  const [loadFailed, setLoadFailed] = useState(false)

  const setSettings = useCallback((next: AIProviderSettingsPublic) => {
    setKnownSettings(next)
    setLoadFailed(false)
  }, [])

  useAiSettingsLoader(
    apiKey,
    useCallback(
      (data) => {
        if (data === null) {
          setLoadFailed(true)
          return
        }
        setForm((prev) => ({
          ...prev,
          providerId: data.providerId,
          model: data.model ?? '',
        }))
        setSettings(data)
      },
      [setForm, setSettings],
    ),
  )

  return { settings, loadFailed, setSettings }
}

'use client'

import { AI_SETTINGS_MESSAGE_MS } from '@/constants/settings'
import type {
  AiSettingsSaveStatus,
  AiSettingsStatusState,
} from '@/types/settings'
import { useCallback, useRef, useState } from 'react'

/** Save status and message, with a success that clears itself after a delay. */
export function useAiSettingsStatus(): AiSettingsStatusState {
  const [saveStatus, setStatus] = useState<AiSettingsSaveStatus>('idle')
  const [message, setMessage] = useState('')

  const clearing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Whatever is said next stays: the timer belongs to the earlier success.
  const setSaveStatus = useCallback((status: AiSettingsSaveStatus) => {
    clearTimeout(clearing.current)
    setStatus(status)
  }, [])

  const reportSuccess = useCallback(
    (text: string) => {
      setSaveStatus('success')
      setMessage(text)
      clearing.current = setTimeout(() => {
        setMessage('')
        setStatus('idle')
      }, AI_SETTINGS_MESSAGE_MS)
    },
    [setSaveStatus],
  )

  return { saveStatus, setSaveStatus, message, setMessage, reportSuccess }
}

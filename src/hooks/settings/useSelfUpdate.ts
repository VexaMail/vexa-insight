'use client'

import { APPLY_UPDATE_CONFIRM_MESSAGE } from '@/constants/updates'
import type { UseSelfUpdateReturn } from '@/types/settings'
import type { SelfUpdateStatus } from '@/types/updates'
import { fetchSelfUpdateStatus, startSelfUpdate } from '@/utils/settings'
import { useCallback, useState } from 'react'
import { useSelfUpdatePolling } from './useSelfUpdatePolling'

export function useSelfUpdate(apiKey: string): UseSelfUpdateReturn {
  const [status, setStatus] = useState<SelfUpdateStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isStarting, setIsStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setStatus(await fetchSelfUpdateStatus())
      setLoadError(null)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useSelfUpdatePolling(status?.log.running, load)

  const start = useCallback(async () => {
    setIsStarting(true)
    setStartError(null)
    try {
      setStatus(await startSelfUpdate(apiKey))
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setIsStarting(false)
    }
  }, [apiKey])

  const handleApplyClick = useCallback(() => {
    if (!apiKey.trim()) return
    if (
      typeof window !== 'undefined' &&
      !window.confirm(APPLY_UPDATE_CONFIRM_MESSAGE)
    ) {
      return
    }
    void start()
  }, [apiKey, start])

  return {
    status,
    isLoading,
    isStarting,
    error: startError ?? loadError,
    handleApplyClick,
  }
}

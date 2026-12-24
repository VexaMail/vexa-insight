'use client'

import type { ClearConfirmation } from '@/types/settings'
import { useCallback, useState } from 'react'

/** Holds a clear back until the person confirms it. */
export function useClearConfirmation(onClear: () => void): ClearConfirmation {
  const [isAsking, setIsAsking] = useState(false)

  const ask = useCallback(() => {
    setIsAsking(true)
  }, [])
  const cancel = useCallback(() => {
    setIsAsking(false)
  }, [])
  const confirm = useCallback(() => {
    setIsAsking(false)
    onClear()
  }, [onClear])

  return { isAsking, ask, cancel, confirm }
}

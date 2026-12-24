'use client'

import { useEffect, useRef } from 'react'

/**
 * Tells whether a request is still the newest one. `start` begins one and
 * returns the check; a new `key` also makes earlier requests outdated.
 */
export function useLatestRequest(key: string): () => () => boolean {
  const latest = useRef(0)
  useEffect(() => {
    latest.current += 1
  }, [key])

  return () => {
    latest.current += 1
    const id = latest.current
    return () => id === latest.current
  }
}

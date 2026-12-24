'use client'

import type { UseSndsConnectionReturn } from '@/types/settings'
import type { SndsConnectionPublic } from '@/types/snds'
import { callSndsAdminApi } from '@/utils/settings'
import { useEffect, useState } from 'react'

/** The SNDS connection state, loaded once the admin key is known. */
export function useSndsConnection(apiKey: string): UseSndsConnectionReturn {
  const [connection, setConnection] = useState<SndsConnectionPublic | null>(
    null,
  )

  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    if (!apiKey) return
    void (async () => {
      const result = await callSndsAdminApi<SndsConnectionPublic>(
        apiKey,
        '',
        'GET',
      )
      setLoadFailed(!result.ok)
      if (result.ok) setConnection(result.data)
    })()
  }, [apiKey])

  return { connection, loadFailed, setConnection }
}

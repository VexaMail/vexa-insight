'use client'

import type {
  RetryUnreadableMailResponse,
  UseRetryUnreadableMailReturn,
} from '@/types/ingest'
import { describeRetryResult } from '@/utils/ingest'
import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'

/** Reads the kept mail again now and reloads the page. */
export function useRetryUnreadableMail(): UseRetryUnreadableMailReturn {
  const router = useRouter()
  const [retrying, setRetrying] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const retry = useCallback(() => {
    setRetrying(true)
    void (async () => {
      try {
        const response = await fetch('/api/v1/admin/unreadable-mail/retry', {
          method: 'POST',
        })
        if (!response.ok) throw new Error('retry failed')
        const body = (await response.json()) as RetryUnreadableMailResponse
        setMessage(describeRetryResult(body.data))
        router.refresh()
      } catch {
        setMessage('The mail could not be tried again')
      } finally {
        setRetrying(false)
      }
    })()
  }, [router])
  return { retrying, message, retry }
}

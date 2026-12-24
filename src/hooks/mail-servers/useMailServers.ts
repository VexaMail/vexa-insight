'use client'

import type {
  MailServersReport,
  MailServersResponse,
  UseMailServersReturn,
} from '@/types/mail-servers'
import { useState } from 'react'

/** The stored test of a domain's mail servers, and a way to run it again. */
export function useMailServers(
  domainId: number,
  stored: MailServersReport | null,
): UseMailServersReturn {
  const [report, setReport] = useState(stored)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const failed = 'The test failed'

  function check() {
    setPending(true)
    setError(null)
    void (async () => {
      try {
        const response = await fetch(
          `/api/v1/domains/${String(domainId)}/mail-servers/check`,
          { method: 'POST' },
        )
        const body = (await response.json()) as MailServersResponse
        if (body.data) setReport(body.data)
        else setError(body.error?.message ?? failed)
      } catch {
        setError(failed)
      } finally {
        setPending(false)
      }
    })()
  }

  return { report, error, pending, check }
}

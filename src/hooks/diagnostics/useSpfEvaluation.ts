'use client'

import type {
  SpfEvaluation,
  SpfEvaluationInput,
  SpfEvaluationResponse,
  UseSpfEvaluationReturn,
} from '@/types/diagnostics'
import { useState } from 'react'

/** Asks the server for the SPF result of one sender; stores nothing. */
export function useSpfEvaluation(domainId: number): UseSpfEvaluationReturn {
  const [evaluation, setEvaluation] = useState<SpfEvaluation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const failed = 'The SPF check failed'

  function run(input: SpfEvaluationInput) {
    setPending(true)
    setError(null)
    void (async () => {
      try {
        const response = await fetch(
          `/api/v1/domains/${String(domainId)}/dns/spf-evaluation`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(input),
          },
        )
        const body = (await response.json()) as SpfEvaluationResponse
        setEvaluation(body.data ?? null)
        if (!body.data) setError(body.error?.message ?? failed)
      } catch {
        setEvaluation(null)
        setError(failed)
      } finally {
        setPending(false)
      }
    })()
  }

  return { evaluation, error, pending, run }
}

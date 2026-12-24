'use client'

import { rerunDomainDiagnostics } from '@/actions/rerunDomainDiagnostics'
import type { UseDiagnosticsRerunReturn } from '@/types/diagnostics'
import { useTransition } from 'react'

/**
 * Re-runs the checks with every lookup live. `isPending` stays true until the
 * new result renders.
 */
export function useDiagnosticsRerun(domain: string): UseDiagnosticsRerunReturn {
  const [isPending, startTransition] = useTransition()

  function rerun() {
    startTransition(async () => rerunDomainDiagnostics(domain))
  }

  return { isPending, rerun }
}

import type { ConnectionTestResult } from '@/types/settings'
import { useState } from 'react'

/** Runs a mailbox connection test and keeps its answer for the row. */
export function useConnectionTest(test: () => Promise<ConnectionTestResult>) {
  const [isTesting, setIsTesting] = useState(false)
  const [result, setResult] = useState<ConnectionTestResult | null>(null)

  async function run(): Promise<void> {
    setIsTesting(true)
    setResult(null)
    setResult(await test())
    setIsTesting(false)
  }

  return { isTesting, result, run }
}

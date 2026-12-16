import { useState } from 'react'
import type { PublicCheck } from '../../../types/public-check/PublicCheck'
import { fetchPublicReport } from '../fetchPublicReport'
import { readFormText } from '../readFormText'

export function usePublicDkimLookup() {
  const [check, setCheck] = useState<PublicCheck | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const submit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const domain = readFormText(form, 'domain')
    const selector = readFormText(form, 'selector')
    setError(null)
    // Without a selector the API tries common ones, which is not this tool.
    if (!domain || !selector) {
      setCheck(null)
      setError('Enter a domain and a DKIM selector.')
      return
    }
    setPending(true)
    try {
      const report = await fetchPublicReport(domain, undefined, selector)
      setCheck(report.checks.find((item) => item.name === 'DKIM') ?? null)
    } catch (caught) {
      setCheck(null)
      setError(caught instanceof Error ? caught.message : 'Check failed.')
    } finally {
      setPending(false)
    }
  }

  return { check, error, pending, submit }
}

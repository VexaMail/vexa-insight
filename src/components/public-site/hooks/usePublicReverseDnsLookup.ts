import type { PublicCheck } from '@/types/public-check'
import { useState } from 'react'
import { fetchPublicReverseDns } from '../fetchPublicReverseDns'
import { readFormText } from '../readFormText'

export function usePublicReverseDnsLookup() {
  const [check, setCheck] = useState<PublicCheck | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const submit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const address = readFormText(new FormData(event.currentTarget), 'ip')
    setError(null)
    setPending(true)
    try {
      setCheck((await fetchPublicReverseDns(address)).check)
    } catch (caught) {
      setCheck(null)
      setError(caught instanceof Error ? caught.message : 'Lookup failed.')
    } finally {
      setPending(false)
    }
  }

  return { check, error, pending, submit }
}

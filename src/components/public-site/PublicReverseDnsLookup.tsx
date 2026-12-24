'use client'

import { PublicCheckCard } from './PublicCheckCard'
import { PublicReverseDnsForm } from './PublicReverseDnsForm'
import { usePublicReverseDnsLookup } from './hooks/usePublicReverseDnsLookup'

export function PublicReverseDnsLookup() {
  const { check, error, pending, submit } = usePublicReverseDnsLookup()
  return (
    <div>
      <PublicReverseDnsForm pending={pending} submit={submit} />
      <div aria-live="polite" className="mt-6">
        {error ? (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        ) : null}
        {check ? <PublicCheckCard check={check} /> : null}
      </div>
    </div>
  )
}

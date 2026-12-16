'use client'

import { PublicCheckCard } from './PublicCheckCard'
import { PublicDkimLookupForm } from './PublicDkimLookupForm'
import { usePublicDkimLookup } from './hooks/usePublicDkimLookup'

export function PublicDkimLookup() {
  const { check, error, pending, submit } = usePublicDkimLookup()
  return (
    <div>
      <PublicDkimLookupForm pending={pending} submit={submit} />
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

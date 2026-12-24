'use client'

import { useRef, useState } from 'react'

/**
 * The saving flag of a dialog that can be closed or reopened while a save is
 * under way. `begin` marks one as started and returns whether it is still the
 * dialog's own; `reset` disowns it.
 */
export function useSavingSession() {
  const [saving, setSaving] = useState(false)
  const session = useRef(0)

  return {
    saving,
    begin: () => {
      const started = session.current
      setSaving(true)
      return () => session.current === started
    },
    reset: () => {
      session.current += 1
      setSaving(false)
    },
  }
}

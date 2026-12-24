import type { NumberDraftParams } from '@/types/settings'
import type { ChangeEvent } from 'react'
import { useState } from 'react'

/**
 * Input props of a number field that keeps the text as typed until it loses
 * focus, so it can be emptied and any number typed without a default jumping in.
 */
export function useNumberDraft({
  value,
  fallback,
  onCommit,
}: NumberDraftParams) {
  const [draft, setDraft] = useState<string | null>(null)
  return {
    value: draft ?? value,
    onChange: ({ target }: ChangeEvent<HTMLInputElement>) => {
      setDraft(target.value)
      const typed = Number.parseInt(target.value, 10)
      onCommit(Number.isNaN(typed) ? fallback : typed)
    },
    onBlur: () => {
      setDraft(null)
    },
  }
}

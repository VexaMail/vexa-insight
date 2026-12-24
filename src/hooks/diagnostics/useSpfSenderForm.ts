'use client'

import type {
  SpfEvaluationInput,
  SpfSenderFields,
  UseSpfSenderFormReturn,
} from '@/types/diagnostics'
import type { SyntheticEvent } from 'react'
import { useState } from 'react'

/** The state of the sender check form. */
export function useSpfSenderForm(
  onCheck: (input: SpfEvaluationInput) => void,
): UseSpfSenderFormReturn {
  const [fields, setFields] = useState<SpfSenderFields>({
    ip: '',
    sender: '',
    helo: '',
  })
  return {
    fields,
    setField: (name) => (value) => {
      setFields((current) => ({ ...current, [name]: value }))
    },
    submit: (event: SyntheticEvent) => {
      event.preventDefault()
      onCheck({
        ip: fields.ip.trim(),
        sender: fields.sender.trim() || undefined,
        helo: fields.helo.trim() || undefined,
      })
    },
  }
}

import type { SyntheticEvent } from 'react'
import type { SpfSenderFields } from './SpfSenderFields'

export type UseSpfSenderFormReturn = {
  readonly fields: SpfSenderFields
  readonly setField: (name: keyof SpfSenderFields) => (value: string) => void
  readonly submit: (event: SyntheticEvent) => void
}

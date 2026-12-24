import type { ReactNode } from 'react'

export type ModelComboboxOptionProps = {
  readonly id: string
  readonly selected: boolean
  readonly highlighted: boolean
  readonly onSelect: () => void
  readonly children: ReactNode
}

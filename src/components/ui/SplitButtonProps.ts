import type { ReactNode } from 'react'

export type SplitButtonProps = {
  /** Content of the main action: an icon, a label, or both. */
  readonly children: ReactNode
  readonly onClick: () => void
  readonly disabled?: boolean
  /** The menu half, normally a `DropdownMenu` with `SPLIT_BUTTON_TRIGGER_CLASS`. */
  readonly menu: ReactNode
}

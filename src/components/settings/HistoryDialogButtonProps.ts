import type { ReactNode } from 'react'

export type HistoryDialogButtonProps = {
  /** Accessible name of the button, which only reads "History". */
  readonly label: string
  readonly title: string
  readonly description: string
  /** Mounted when the dialog opens, so it loads its data only then. */
  readonly children: ReactNode
}

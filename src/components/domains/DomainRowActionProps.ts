import type { ReactNode } from 'react'

export type DomainRowActionProps = {
  readonly href: string
  readonly title: string
  /** The name read out; it says which domain the row is about. */
  readonly label: string
  readonly icon: ReactNode
  readonly onNavigate?: (() => void) | undefined
}

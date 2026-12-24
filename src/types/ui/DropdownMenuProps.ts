import type { ReactNode } from 'react'

export type DropdownMenuProps = {
  /** What the trigger button shows: a label, an icon, or both. */
  readonly trigger: ReactNode
  /** Accessible name of the menu, and of the trigger when it is icon-only. */
  readonly label: string
  /** Accessible name for a trigger that has visible text, when the menu label is more specific. */
  readonly triggerLabel?: string
  /** Set when the trigger has no visible text, e.g. a kebab icon. */
  readonly iconOnly?: boolean
  /** `trigger` is itself a button element that forwards its ref and props. */
  readonly triggerAsChild?: boolean
  readonly triggerClassName?: string
  readonly contentClassName?: string
  readonly align?: 'start' | 'center' | 'end'
  /** Set with `onOpenChange` when the parent decides whether the menu is open. */
  readonly open?: boolean | undefined
  readonly onOpenChange?: ((open: boolean) => void) | undefined
  /** `DropdownMenuItem`s. */
  readonly children: ReactNode
}

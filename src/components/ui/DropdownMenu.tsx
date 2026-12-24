'use client'

import { useDropdownMenu } from '@/hooks/ui'
import { cn } from '@/lib/utils'
import type { DropdownMenuProps } from '@/types/ui'
import { Popover } from './popover'
import { PopoverContent } from './PopoverContent'
import { PopoverTrigger } from './PopoverTrigger'

/**
 * A button that opens a list of actions or links. Keyboard: the first item
 * takes focus, arrows, Home and End move between items, Enter or Space
 * chooses one, Escape closes and returns focus to the button. It keeps its own
 * open state unless the parent passes `open` and `onOpenChange`.
 */
export function DropdownMenu({
  trigger,
  label,
  iconOnly = false,
  triggerLabel,
  triggerAsChild = false,
  triggerClassName,
  contentClassName,
  align = 'end',
  open,
  onOpenChange,
  children,
}: Readonly<DropdownMenuProps>) {
  const menu = useDropdownMenu({ open, onOpenChange })
  return (
    <Popover open={menu.open} onOpenChange={menu.onOpenChange}>
      <PopoverTrigger
        asChild={triggerAsChild}
        aria-haspopup="menu"
        {...(iconOnly || triggerLabel !== undefined
          ? { 'aria-label': triggerLabel ?? label }
          : {})}
        className={cn('cursor-pointer', triggerClassName)}
      >
        {trigger}
      </PopoverTrigger>
      <PopoverContent
        role="menu"
        aria-label={label}
        align={align}
        onOpenAutoFocus={menu.onOpenAutoFocus}
        onKeyDown={menu.onKeyDown}
        onClick={menu.onClick}
        className={cn('flex w-56 flex-col gap-0.5 p-1.5', contentClassName)}
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}

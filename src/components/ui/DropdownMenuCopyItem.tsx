'use client'

import { useCopyButton } from '@/hooks/ui'
import type { DropdownMenuCopyItemProps } from '@/types/ui'
import { Check, Copy } from 'lucide-react'
import { DropdownMenuItem } from './DropdownMenuItem'

/** A `DropdownMenu` item that copies one value, says so and keeps the menu open. */
export function DropdownMenuCopyItem({
  label,
  value,
}: Readonly<DropdownMenuCopyItemProps>) {
  const { copied, handleCopy } = useCopyButton(value)
  return (
    <DropdownMenuItem
      keepOpen
      icon={copied ? <Check className="text-success!" /> : <Copy />}
      onSelect={() => {
        void handleCopy()
      }}
    >
      <span aria-live="polite">
        {copied ? `Copied ${label}` : `Copy ${label}`}
      </span>
    </DropdownMenuItem>
  )
}

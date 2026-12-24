'use client'

import { Button, ConsoleLink } from '@/components/ui'
import type { DomainRowActionProps } from './DomainRowActionProps'

/** Icon link in the domains table row, kept out of the row click handler. */
export function DomainRowAction({
  href,
  title,
  icon,
  onNavigate,
}: DomainRowActionProps) {
  return (
    <ConsoleLink
      href={href}
      title={title}
      onClick={(e) => {
        e.stopPropagation()
        onNavigate?.()
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground hover:text-foreground h-7 w-7"
      >
        {icon}
      </Button>
    </ConsoleLink>
  )
}

'use client'

import { Button, ConsoleLink } from '@/components/ui'
import type { DomainRowActionProps } from './DomainRowActionProps'

/** Icon link in the domains table row, kept out of the row click handler. */
export function DomainRowAction({
  href,
  title,
  label,
  icon,
  onNavigate,
}: DomainRowActionProps) {
  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:text-foreground h-7 w-7"
    >
      <ConsoleLink
        href={href}
        title={title}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation()
          onNavigate?.()
        }}
      >
        {icon}
      </ConsoleLink>
    </Button>
  )
}

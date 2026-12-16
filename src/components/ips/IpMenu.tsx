'use client'

import { DropdownMenu, DropdownMenuItem } from '@/components/ui'
import { IP_MENU_ICONS, IP_MENU_TRIGGER_ICONS } from '@/constants/ips'
import { cn } from '@/lib/utils'
import type { IpMenuProps } from '@/types/ips'
import { ArrowUpRight, ChevronDown } from 'lucide-react'

/** A button that opens a short list of links: investigate, external tools. */
export function IpMenu({
  label,
  trigger,
  items,
  block = false,
}: Readonly<IpMenuProps>) {
  const Lead = IP_MENU_TRIGGER_ICONS[trigger]
  return (
    <DropdownMenu
      label={label}
      contentClassName="w-72"
      triggerClassName={cn(
        'border-border bg-card text-foreground hover:bg-accent focus-visible:ring-ring inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none',
        block && 'w-full',
        trigger === 'filter' && 'min-h-9 px-2.5 text-xs',
      )}
      trigger={
        <>
          <Lead className="h-4 w-4" aria-hidden="true" />
          {label}
          <ChevronDown
            className="text-muted-foreground h-4 w-4"
            aria-hidden="true"
          />
        </>
      }
    >
      {items.map((item) => {
        const Icon = IP_MENU_ICONS[item.kind]
        return (
          <DropdownMenuItem
            key={item.key}
            href={item.href}
            external={item.external === true}
            scroll={false}
            icon={<Icon aria-hidden="true" />}
          >
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            {item.external ? <ArrowUpRight aria-hidden="true" /> : null}
          </DropdownMenuItem>
        )
      })}
    </DropdownMenu>
  )
}

'use client'

import { DropdownMenu, DropdownMenuCopyItem } from '@/components/ui'
import type { IpMoreMenuProps } from '@/types/ips'
import { EllipsisVertical } from 'lucide-react'

/** Secondary actions of a source: copy its address and its hostname. */
export function IpMoreMenu({ ip, hostname }: Readonly<IpMoreMenuProps>) {
  return (
    <DropdownMenu
      iconOnly
      label="More actions"
      triggerClassName="border-border bg-card text-foreground hover:bg-accent focus-visible:ring-ring inline-flex h-10 w-10 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
      trigger={<EllipsisVertical className="h-4 w-4" aria-hidden="true" />}
    >
      <DropdownMenuCopyItem label="IP address" value={ip} />
      {hostname ? (
        <DropdownMenuCopyItem label="hostname" value={hostname} />
      ) : null}
    </DropdownMenu>
  )
}

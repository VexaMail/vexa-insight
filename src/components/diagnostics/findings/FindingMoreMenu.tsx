'use client'

import {
  DropdownMenu,
  DropdownMenuCopyItem,
  DropdownMenuItem,
} from '@/components/ui'
import { diagnosticsSectionHref } from '@/utils/diagnostics'
import { ArrowRight, ChevronDown } from 'lucide-react'
import type { FindingLinkProps } from './FindingLinkProps'

/** Copy the record to publish, when there is one, and open the evidence. */
export function FindingMoreMenu({ finding, base }: Readonly<FindingLinkProps>) {
  return (
    <DropdownMenu
      label="More actions"
      triggerLabel={`More actions for ${finding.check}`}
      triggerClassName="border-border bg-card text-foreground hover:bg-accent focus-visible:ring-ring inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      contentClassName="w-48"
      trigger={
        <>
          More
          <ChevronDown aria-hidden className="h-3.5 w-3.5" />
        </>
      }
    >
      {finding.fix === null ? null : (
        <DropdownMenuCopyItem label="record" value={finding.fix.value} />
      )}
      <DropdownMenuItem
        href={diagnosticsSectionHref(base, finding.section)}
        icon={<ArrowRight />}
      >
        View details
      </DropdownMenuItem>
    </DropdownMenu>
  )
}

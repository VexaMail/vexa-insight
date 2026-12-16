'use client'

import { DropdownMenu, DropdownMenuItem } from '@/components/ui'
import { SPLIT_BUTTON_TRIGGER_CLASS } from '@/constants/ui'
import { diagnosticsTabHref } from '@/utils/diagnostics'
import { ChevronDown, Globe, Wand2 } from 'lucide-react'
import type { RerunDiagnosticsButtonProps } from './RerunDiagnosticsButtonProps'

/** The split half of the run button: the domain and the record generator. */
export function RunDiagnosticsMenu({
  base,
}: Readonly<RerunDiagnosticsButtonProps>) {
  return (
    <DropdownMenu
      iconOnly
      label="More run options"
      triggerClassName={SPLIT_BUTTON_TRIGGER_CLASS}
      trigger={<ChevronDown aria-hidden className="h-4 w-4" />}
    >
      <DropdownMenuItem
        href={`/domains/${encodeURIComponent(base.domain)}`}
        icon={<Globe />}
      >
        Domain overview
      </DropdownMenuItem>
      <DropdownMenuItem
        href={diagnosticsTabHref({ ...base, tab: 'generator' })}
        icon={<Wand2 />}
      >
        Generate records
      </DropdownMenuItem>
    </DropdownMenu>
  )
}

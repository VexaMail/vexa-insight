'use client'

import { DropdownMenu, DropdownMenuItem } from '@/components/ui'
import { HEADER_BUTTON_CLASS } from '@/constants/domains'
import { useDomainActions } from '@/hooks/domains'
import type { DomainActionsMenuProps } from '@/types/domains'
import { domainTabHref } from '@/utils/domains'
import { Activity, ChevronDown, Copy, FileText, RefreshCw } from 'lucide-react'

/** Diagnostics, a fresh DNS check, the reports and a copy of the name. */
export function DomainActionsMenu({
  domainId,
  domainName,
}: Readonly<DomainActionsMenuProps>) {
  const actions = useDomainActions(domainId, domainName)
  return (
    <DropdownMenu
      label="Domain actions"
      triggerClassName={HEADER_BUTTON_CLASS}
      contentClassName="w-64"
      trigger={
        <>
          Actions <ChevronDown className="h-4 w-4" aria-hidden />
        </>
      }
    >
      <DropdownMenuItem
        href={`/diagnostics/${encodeURIComponent(domainName)}`}
        icon={<Activity />}
      >
        Open diagnostics
      </DropdownMenuItem>
      <DropdownMenuItem
        keepOpen
        icon={<RefreshCw className={actions.checking ? 'animate-spin' : ''} />}
        onSelect={actions.handleCheckNow}
        disabled={actions.checking}
      >
        {actions.checking ? 'Checking DNS' : 'Re-run DNS check'}
      </DropdownMenuItem>
      <DropdownMenuItem
        href={domainTabHref(domainName, 'reports')}
        icon={<FileText />}
      >
        Open reports
      </DropdownMenuItem>
      <DropdownMenuItem keepOpen icon={<Copy />} onSelect={actions.handleCopy}>
        {actions.copied ? 'Copied' : 'Copy domain'}
      </DropdownMenuItem>
      {actions.message ? (
        <p
          role="status"
          className="text-muted-foreground px-2.5 py-1.5 text-xs"
        >
          {actions.message}
        </p>
      ) : null}
    </DropdownMenu>
  )
}

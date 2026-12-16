import { DropdownMenu, DropdownMenuItem } from '@/components/ui'
import { HEADER_BUTTON_CLASS } from '@/constants/domains'
import type { DomainActionsMenuProps } from '@/types/domains'
import { domainTabHref, sourcesCsvHref } from '@/utils/domains'
import {
  Download,
  ExternalLink,
  History,
  MoreVertical,
  Network,
} from 'lucide-react'

/** Less frequent links: the website, DNS, history and the sources file. */
export function DomainMoreMenu({
  domainId,
  domainName,
}: Readonly<DomainActionsMenuProps>) {
  return (
    <DropdownMenu
      iconOnly
      label="More domain actions"
      triggerClassName={`${HEADER_BUTTON_CLASS} w-10 justify-center px-0`}
      contentClassName="w-64"
      trigger={<MoreVertical className="h-4 w-4" aria-hidden />}
    >
      <DropdownMenuItem
        href={domainTabHref(domainName, 'dns')}
        icon={<Network />}
      >
        DNS records
      </DropdownMenuItem>
      <DropdownMenuItem
        href={domainTabHref(domainName, 'history')}
        icon={<History />}
      >
        History
      </DropdownMenuItem>
      <DropdownMenuItem
        href={sourcesCsvHref(domainId)}
        icon={<Download />}
        download
      >
        Download sources (CSV)
      </DropdownMenuItem>
      <DropdownMenuItem
        href={`https://${domainName}`}
        icon={<ExternalLink />}
        external
      >
        Open {domainName}
      </DropdownMenuItem>
    </DropdownMenu>
  )
}

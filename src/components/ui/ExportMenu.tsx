import { HEADER_BUTTON_CLASS } from '@/constants/domains'
import type { ExportMenuProps } from '@/types/ui'
import { ChevronDown, FileJson, FileSpreadsheet } from 'lucide-react'
import { DropdownMenu } from './DropdownMenu'
import { DropdownMenuItem } from './DropdownMenuItem'

/** Download the list beside it as CSV or JSON. */
export function ExportMenu({ label, hrefs }: Readonly<ExportMenuProps>) {
  return (
    <DropdownMenu
      label={label}
      triggerClassName={HEADER_BUTTON_CLASS}
      trigger={
        <>
          Export <ChevronDown className="h-4 w-4" aria-hidden />
        </>
      }
    >
      <DropdownMenuItem href={hrefs.csv} icon={<FileSpreadsheet />} download>
        CSV
      </DropdownMenuItem>
      <DropdownMenuItem href={hrefs.json} icon={<FileJson />} download>
        JSON
      </DropdownMenuItem>
    </DropdownMenu>
  )
}

import { ExportMenu } from '@/components/ui'
import { buildExportHrefs } from '@/utils/csv'
import type { IpsExportMenuProps } from './IpsExportMenuProps'

/** Download the sending sources of the chosen range and cause. */
export function IpsExportMenu({
  searchParams,
  cause,
}: Readonly<IpsExportMenuProps>) {
  const { days, from, to } = searchParams
  return (
    <ExportMenu
      label="Export sending sources"
      hrefs={buildExportHrefs('/api/v1/sources', { days, from, to, cause })}
    />
  )
}

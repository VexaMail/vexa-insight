'use client'

import { ExportMenu } from '@/components/ui'
import { useDateFilterParams } from '@/hooks/useDateFilterParams'
import { buildExportHrefs } from '@/utils/csv'
import type { ReportsExportMenuProps } from './ReportsExportMenuProps'

/** Download every report the list's filters match, not only this page. */
export function ReportsExportMenu({
  search,
  org,
  domain,
  domainName,
}: Readonly<ReportsExportMenuProps>) {
  const dates = useDateFilterParams()
  const filters = domainName
    ? { search, org, domain: domainName }
    : { ...Object.fromEntries(new URLSearchParams(dates)), search, org, domain }
  return (
    <ExportMenu
      label="Export reports"
      hrefs={buildExportHrefs('/api/v1/reports/export', filters)}
    />
  )
}

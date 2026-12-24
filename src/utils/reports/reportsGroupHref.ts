import type { SearchParamsRecord } from '@/types/ips'
import type { ReportsGroupKey } from '@/types/reports'
import { withSearchParam } from '@/utils/ips'

/** Where a group opens: the address page, or the receiver's reports. */
export function reportsGroupHref(
  group: ReportsGroupKey,
  key: string | null,
  searchParams: SearchParamsRecord,
): string | null {
  if (key === null) return null
  if (group === 'source') return `/ips/${encodeURIComponent(key)}`
  if (group !== 'receiver') return null
  return withSearchParam(
    '/reports',
    { ...searchParams, view: undefined },
    'org',
    key,
  )
}

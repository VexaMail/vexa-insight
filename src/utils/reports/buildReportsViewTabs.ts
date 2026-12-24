import {
  REPORTS_GROUP_DEFINITIONS,
  REPORTS_GROUP_KEYS,
} from '@/constants/reports'
import type { SearchParamsRecord } from '@/types/ips'
import type { TabNavItem } from '@/types/ui'
import { withSearchParam } from '@/utils/ips'
import { FileText } from 'lucide-react'

/** The list and its groupings as tabs that keep the page's filters. */
export function buildReportsViewTabs(
  searchParams: SearchParamsRecord,
): TabNavItem[] {
  return [
    {
      key: 'list',
      label: 'Reports',
      href: withSearchParam('/reports', searchParams, 'view', null),
      icon: FileText,
    },
    ...REPORTS_GROUP_KEYS.map((key) => ({
      key,
      label: REPORTS_GROUP_DEFINITIONS[key].label,
      href: withSearchParam('/reports', searchParams, 'view', key),
      icon: REPORTS_GROUP_DEFINITIONS[key].icon,
    })),
  ]
}

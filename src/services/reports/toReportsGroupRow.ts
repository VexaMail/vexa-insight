import { REPORTS_RESULT_LABELS } from '@/constants/reports'
import type {
  ReportsGroupKey,
  ReportsGroupRow,
  ReportsGroupTotals,
} from '@/types/reports'
import { regionName } from './regionName'

/** Names a group for the reader; an unknown host or country says so. */
export function toReportsGroupRow(
  group: ReportsGroupKey,
  totals: ReportsGroupTotals,
): ReportsGroupRow {
  const key = totals.key ?? ''
  const labels: Record<ReportsGroupKey, string> = {
    source: key,
    result: REPORTS_RESULT_LABELS[key] ?? `Failed DMARC, ${key}`,
    receiver: key,
    host: key || 'No reverse DNS',
    country: regionName(totals.key) ?? 'Unknown country',
  }
  return {
    ...totals,
    label: labels[group],
    detail: group === 'source' ? (totals.hostname ?? 'No reverse DNS') : null,
    countryCode:
      group === 'source' || group === 'country' ? totals.countryCode : null,
  }
}

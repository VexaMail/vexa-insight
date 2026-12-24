import type { DmarcReportDateRange } from '@/types/dmarc'

import { readEpochSeconds } from './readEpochSeconds'

export function readReportDateRange(
  metadata: Record<string, unknown> | undefined,
): DmarcReportDateRange {
  const dateRange = metadata?.['date_range'] as
    Record<string, unknown> | undefined
  return {
    beginTs: readEpochSeconds(dateRange?.['begin']),
    endTs: readEpochSeconds(dateRange?.['end']),
  }
}

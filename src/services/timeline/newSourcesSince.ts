import { NEW_SOURCE_BASELINE_DAYS } from '@/constants/retention'
import { getSettingsRow } from '@/services/settings-store'
import { toUnixSeconds } from '@/utils/dates'
import { retentionCutoff } from '@/utils/retention'

/**
 * Earliest first report that still means a source is new. With a retention
 * limit, one first seen right after the cut-off may just have lost its older
 * reports, so the kept history has to start well before it.
 */
export function newSourcesSince(since: number): number {
  const days = getSettingsRow()?.retentionReportsDays ?? 0
  const known = retentionCutoff(new Date(), days - NEW_SOURCE_BASELINE_DAYS)
  return known === null ? since : Math.max(since, toUnixSeconds(known))
}

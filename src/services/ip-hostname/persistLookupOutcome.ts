import { ipHostnameEnrichments } from '@/lib/db'
import type { ReportTransaction } from '@/types/reports'
import { buildLookupOutcomeRow } from './buildLookupOutcomeRow'
import type { PersistLookupOutcomeInput } from './PersistLookupOutcomeInput'

/** Upserts the enrichment row for one completed reverse-DNS lookup. */
export function persistLookupOutcome(
  tx: ReportTransaction,
  { ip, ...outcome }: PersistLookupOutcomeInput,
): void {
  const row = buildLookupOutcomeRow(outcome)

  tx.insert(ipHostnameEnrichments)
    .values({ ip, ...row })
    .onConflictDoUpdate({ target: ipHostnameEnrichments.ip, set: row })
    .run()
}

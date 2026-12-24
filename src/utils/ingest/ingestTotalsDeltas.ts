import type {
  IngestActivityPoint,
  IngestTotalsDeltas,
  IngestWindowTotals,
} from '@/types/ingest'
import { countDelta } from '@/utils/dashboard'
import { summarizeIngestActivity } from './summarizeIngestActivity'

/**
 * Change of the ingest totals against the previous window. A window without a
 * single run measured nothing, so it has no change rather than a -100% one.
 */
export function ingestTotalsDeltas(
  activity: readonly IngestActivityPoint[],
  previous: IngestWindowTotals | null,
): IngestTotalsDeltas {
  if (activity.length === 0 || previous === null) {
    return { processed: null, ingested: null }
  }
  const { processed, ingested } = summarizeIngestActivity(activity)
  return {
    processed: countDelta({
      current: processed,
      previous: previous.processed,
    }),
    ingested: countDelta({ current: ingested, previous: previous.ingested }),
  }
}

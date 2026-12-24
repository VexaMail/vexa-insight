import { StatTile } from '@/components/ui'
import type { IngestKpiTilesProps } from '@/types/ingest'
import { summarizeIngestActivity } from '@/utils/ingest'
import { TriangleAlert } from 'lucide-react'
import { IngestFreshnessTile } from './IngestFreshnessTile'
import { IngestTotalTiles } from './IngestTotalTiles'

/** Mail fetched, reports stored, failed runs and the age of the newest data. */
export function IngestKpiTiles({
  health,
  activity,
  previousTotals,
}: Readonly<IngestKpiTilesProps>) {
  const summary = summarizeIngestActivity(activity)
  const days = String(summary.days)
  const { runs } = health
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <IngestTotalTiles activity={activity} previousTotals={previousTotals} />
      <StatTile
        variant="feature"
        label="Failed runs, 24 h"
        value={String(runs.failedRuns24h)}
        hint={`Last 24 hours · of ${String(runs.runs24h)} runs; ${summary.failedRuns.toLocaleString('en-US')} failed in ${days} days`}
        tone={runs.failedRuns24h > 0 ? 'danger' : 'neutral'}
        accent={runs.failedRuns24h > 0 ? 'danger' : 'success'}
        icon={<TriangleAlert />}
        trend={summary.failedRunsTrend}
        trendKind="bars"
      />
      <IngestFreshnessTile health={health} />
    </div>
  )
}

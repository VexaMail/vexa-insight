import { StatTile } from '@/components/ui'
import type { IngestTotalTilesProps } from '@/types/ingest'
import { ingestTotalsDeltas, summarizeIngestActivity } from '@/utils/ingest'
import { FileText, Mail } from 'lucide-react'
import { IngestTotalHint } from './IngestTotalHint'

/** Mail fetched and reports stored, each against the previous window. */
export function IngestTotalTiles({
  activity,
  previousTotals,
}: Readonly<IngestTotalTilesProps>) {
  const summary = summarizeIngestActivity(activity)
  const deltas = ingestTotalsDeltas(activity, previousTotals)
  const span = `Last ${String(summary.days)} days`
  return (
    <>
      <StatTile
        variant="feature"
        label="Emails processed"
        value={summary.processed.toLocaleString('en-US')}
        hint={
          <IngestTotalHint
            hint={`${span} · fetched from the mailboxes`}
            delta={deltas.processed}
          />
        }
        accent="info"
        icon={<Mail />}
        trend={summary.processedTrend}
        trendKind="bars"
      />
      <StatTile
        variant="feature"
        label="Reports ingested"
        value={summary.ingested.toLocaleString('en-US')}
        hint={
          <IngestTotalHint
            hint={`${span} · stored as new reports`}
            delta={deltas.ingested}
          />
        }
        accent="info"
        icon={<FileText />}
        trend={summary.ingestedTrend}
      />
    </>
  )
}

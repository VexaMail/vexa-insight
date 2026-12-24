import { StatusPill } from '@/components/ui'
import type { IngestLastRunValueProps } from '@/types/ingest'
import { formatDuration } from '@/utils/dashboard'
import { formatUtcTime } from '@/utils/format'
import { Check, X } from 'lucide-react'

/** When the latest run started, whether it succeeded and how long it took. */
export function IngestLastRunValue({
  runs,
}: Readonly<IngestLastRunValueProps>) {
  if (!runs.lastRunAt) return <span>Never</span>
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="tabular-nums">{formatUtcTime(runs.lastRunAt)}</span>
      {runs.lastRunSuccess ? (
        <StatusPill variant="solid" tone="success" icon={<Check />}>
          Success
        </StatusPill>
      ) : (
        <StatusPill variant="solid" tone="danger" icon={<X />}>
          Failed
        </StatusPill>
      )}
      {runs.lastDurationMs === null ? null : (
        <span className="text-muted-foreground text-xs tabular-nums">
          took {formatDuration(runs.lastDurationMs)}
        </span>
      )}
    </span>
  )
}

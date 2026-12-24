import { DeltaText } from '@/components/dashboard'
import { INGEST_ACTIVITY_DAYS } from '@/constants/ingest'
import type { IngestTotalHintProps } from '@/types/ingest'

/** Context line of an ingest total, with its change when there is one. */
export function IngestTotalHint({
  hint,
  delta,
}: Readonly<IngestTotalHintProps>) {
  if (delta === null) return hint
  return (
    <>
      {hint} · <DeltaText value={delta} direction="neutral" /> vs previous{' '}
      {INGEST_ACTIVITY_DAYS} days
    </>
  )
}

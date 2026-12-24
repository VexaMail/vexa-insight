import type { ReportsTableEmptyProps } from './ReportsTableEmptyProps'

/** Shown when no report matches and no filter of the table is set. */
export function ReportsTableEmpty({
  isDated,
}: Readonly<ReportsTableEmptyProps>) {
  return (
    <div className="border-border rounded-lg border border-dashed p-8 text-center">
      <p className="text-muted-foreground">
        {isDated
          ? 'No reports in this period. Choose a longer one, or upload a DMARC file or configure IMAP to ingest reports.'
          : 'No reports yet. Upload a DMARC file or configure IMAP to ingest reports.'}
      </p>
    </div>
  )
}

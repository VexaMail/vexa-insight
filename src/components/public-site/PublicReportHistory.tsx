'use client'

import type { PublicReportProps } from '../../types/public-check/PublicReportProps'
import { usePublicReportHistory } from './hooks/usePublicReportHistory'
import { PublicHistoryActions } from './PublicHistoryActions'
import { PublicHistoryComparison } from './PublicHistoryComparison'
import { publicHistoryNote } from './publicHistoryNote'

export function PublicReportHistory({ report }: Readonly<PublicReportProps>) {
  const history = usePublicReportHistory(report)
  return (
    <section
      aria-labelledby="history-heading"
      className="mb-6 rounded-lg border p-4"
    >
      <h2 id="history-heading" className="text-lg font-semibold">
        Scan history
      </h2>
      <p className="text-muted-foreground mt-1 text-xs" role="status">
        {publicHistoryNote(history.status)}
      </p>
      {history.compared ? (
        <PublicHistoryComparison
          report={report}
          older={history.older}
          compared={history.compared}
          onSelect={history.select}
        />
      ) : (
        <p className="mt-3 text-sm">
          No earlier scan of this domain in this browser.
        </p>
      )}
      <PublicHistoryActions
        report={report}
        compared={history.compared}
        count={history.count}
        clear={history.clear}
      />
    </section>
  )
}

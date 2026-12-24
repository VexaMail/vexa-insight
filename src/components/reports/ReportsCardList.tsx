'use client'

import type { ReportsCardListProps } from '@/types/reports'
import { ReportCard } from './ReportCard'

/** Phone and tablet view of the reports list: one summary per report. */
export function ReportsCardList({
  rows,
  domainName,
}: Readonly<ReportsCardListProps>) {
  const scopeIds = rows.map((r) => r.id.toString())
  if (rows.length === 0) {
    return (
      <p className="border-border text-muted-foreground rounded-lg border p-8 text-center text-sm xl:hidden">
        No results found.
      </p>
    )
  }
  return (
    <ul className="border-border divide-border divide-y rounded-lg border xl:hidden">
      {rows.map((row) => (
        <ReportCard
          key={row.id}
          row={row}
          domainName={domainName}
          scopeIds={scopeIds}
        />
      ))}
    </ul>
  )
}

import type { ReportsKpiStripProps } from '@/types/reports'
import { buildReportsKpiTiles, reportsKpiDeltas } from '@/utils/reports'
import { ReportKpiTile } from './ReportKpiTile'

/** Totals of every report the list filters match, above the list itself. */
export function ReportsKpiStrip({
  summary,
  previous,
  trends,
  windowLabel,
}: Readonly<ReportsKpiStripProps>) {
  const deltas = reportsKpiDeltas(summary, previous)
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {buildReportsKpiTiles(summary, trends, windowLabel).map((tile) => (
        <ReportKpiTile
          key={tile.id}
          tile={{ ...tile, delta: deltas[tile.id] ?? null }}
        />
      ))}
    </div>
  )
}

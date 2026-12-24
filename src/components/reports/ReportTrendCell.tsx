import { Sparkline } from '@/components/ui'
import type { ReportTrendCellProps } from '@/types/reports'
import { formatPercent } from '@/utils/format'
import { failingShareTone } from '@/utils/reports'

/** DMARC pass rate of this report after its receiver's previous ones. */
export function ReportTrendCell({
  row,
  className,
}: Readonly<ReportTrendCellProps>) {
  const values = row.passRateTrend ?? []
  const last = values.at(-1)
  if (last === undefined || values.length < 2) {
    return <span className="text-muted-foreground text-xs">No history</span>
  }
  return (
    <Sparkline
      values={values}
      tone={failingShareTone(100 - last, 1)}
      className={className ?? 'h-6 w-20'}
      label={`DMARC pass rate of the last ${String(values.length)} reports from ${row.orgName}: from ${formatPercent(values[0] ?? 0)} to ${formatPercent(last)}`}
    />
  )
}

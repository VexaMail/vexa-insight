import type { ReportsGroupItemProps } from '@/types/reports'
import { formatPercent } from '@/utils/format'
import { partialPercentOf } from '@/utils/reports'
import { ReportsGroupLabel } from './ReportsGroupLabel'

/** Phone summary of one group: the same facts as a table row. */
export function ReportsGroupCard({
  row,
  share,
  href,
}: Readonly<ReportsGroupItemProps>) {
  const passing = formatPercent(
    partialPercentOf(row.passingMessages, row.messages),
  )
  return (
    <li className="space-y-1.5 px-4 py-3 text-sm">
      <div className="flex items-start justify-between gap-3">
        <ReportsGroupLabel row={row} href={href} />
        <p className="text-foreground shrink-0 text-right font-mono tabular-nums">
          {row.messages.toLocaleString('en-US')}
          <span className="text-muted-foreground block text-[11px]">
            messages
          </span>
        </p>
      </div>
      <p className="text-muted-foreground text-xs">
        {formatPercent(share)} of messages · {passing} pass DMARC ·{' '}
        {row.sources.toLocaleString('en-US')}{' '}
        {row.sources === 1 ? 'source' : 'sources'}
      </p>
    </li>
  )
}

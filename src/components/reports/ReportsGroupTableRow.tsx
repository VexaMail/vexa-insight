import type { ReportsGroupItemProps } from '@/types/reports'
import { formatPercent } from '@/utils/format'
import { partialPercentOf } from '@/utils/reports'
import { ReportsGroupLabel } from './ReportsGroupLabel'

/** One group of a grouped reports view, one table row. */
export function ReportsGroupTableRow({
  row,
  share,
  href,
}: Readonly<ReportsGroupItemProps>) {
  const number = 'px-4 py-3 text-right font-mono tabular-nums'
  return (
    <tr className="hover:bg-accent/40 transition-colors duration-150">
      <td className="px-4 py-3">
        <ReportsGroupLabel row={row} href={href} />
      </td>
      <td className={`text-foreground ${number}`}>
        {row.messages.toLocaleString('en-US')}
      </td>
      <td className={`text-muted-foreground ${number}`}>
        {formatPercent(share)}
      </td>
      <td className={`text-foreground ${number}`}>
        {formatPercent(partialPercentOf(row.passingMessages, row.messages))}
      </td>
      <td className={`text-muted-foreground ${number}`}>
        {row.sources.toLocaleString('en-US')}
      </td>
    </tr>
  )
}

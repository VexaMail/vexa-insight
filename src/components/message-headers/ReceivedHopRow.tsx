import { TableCell, TableRow } from '@/components/ui'
import { formatDuration } from '@/utils/dashboard'
import type { ReceivedHopRowProps } from './ReceivedHopRowProps'

export function ReceivedHopRow({
  hop,
  isOwn,
  isForgeable,
}: ReceivedHopRowProps) {
  const delay =
    hop.delay !== null && hop.delay < 0
      ? 'Clocks differ'
      : formatDuration(hop.delay ?? 0)
  return (
    <TableRow className={isForgeable ? 'text-muted-foreground' : undefined}>
      <TableCell className="min-w-36 break-all">
        {hop.by ?? 'Not given'}
        {isOwn ? ' (your server)' : null}
      </TableCell>
      <TableCell className="min-w-36 break-all">
        {[hop.from, hop.ip].filter(Boolean).join(' · ') || 'Not given'}
      </TableCell>
      <TableCell className="whitespace-nowrap tabular-nums">
        {hop.at === null
          ? 'Not given'
          : new Date(hop.at).toISOString().slice(0, 19).replace('T', ' ')}
      </TableCell>
      <TableCell className="whitespace-nowrap tabular-nums">
        {hop.delay === null ? null : delay}
      </TableCell>
    </TableRow>
  )
}

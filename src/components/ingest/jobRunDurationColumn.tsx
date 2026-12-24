import { SortableHeaderButton } from '@/components/ui'
import type { dataTableFeatures } from '@/lib/dataTableFeatures'
import { formatDuration } from '@/utils/dashboard'
import type { ColumnDef } from '@tanstack/react-table'
import type { JobRunRow } from './JobRunRow'

/** How long the run took; a dash while it runs or when it never completed. */
export const jobRunDurationColumn: ColumnDef<
  typeof dataTableFeatures,
  JobRunRow
> = {
  accessorKey: 'durationMs',
  header: ({ column }) => (
    <SortableHeaderButton column={column} label="Duration" />
  ),
  cell: ({ row }) => (
    <span className="text-muted-foreground text-sm whitespace-nowrap tabular-nums">
      {row.original.durationMs === null
        ? '—'
        : formatDuration(row.original.durationMs)}
    </span>
  ),
}

'use client'

import type { dataTableFeatures } from '@/lib/dataTableFeatures'
import type { ColumnDef } from '@tanstack/react-table'
import type { ReportRow } from '../ReportRow'
import { ReportTrendCell } from '../ReportTrendCell'

export const trendColumn: ColumnDef<typeof dataTableFeatures, ReportRow> = {
  id: 'trend',
  header: () => (
    <span
      className="text-muted-foreground text-xs font-medium"
      title="Share of messages passing DMARC in the latest reports of the same receiver about the domain"
    >
      Pass trend
    </span>
  ),
  cell: ({ row }) => <ReportTrendCell row={row.original} />,
  enableGlobalFilter: false,
}

import type { dataTableFeatures } from '@/lib/dataTableFeatures'
import type { Table as ReactTable, RowData } from '@tanstack/react-table'

export type DataTableHeaderRowsProps<TData extends RowData> = {
  table: ReactTable<typeof dataTableFeatures, TData>
}

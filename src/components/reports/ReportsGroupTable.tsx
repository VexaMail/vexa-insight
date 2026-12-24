import { REPORTS_GROUP_DEFINITIONS } from '@/constants/reports'
import type { ReportsGroupTableProps } from '@/types/reports'
import { ReportsGroupCard } from './ReportsGroupCard'
import { ReportsGroupTableRow } from './ReportsGroupTableRow'

/** The groups as a table, and as cards on a phone. */
export function ReportsGroupTable({
  group,
  items,
}: Readonly<ReportsGroupTableProps>) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-muted-foreground text-xs">
            <tr>
              <th scope="col" className="px-4 py-2.5 text-left font-medium">
                {REPORTS_GROUP_DEFINITIONS[group].column}
              </th>
              {['Messages', 'Share', 'DMARC pass', 'Sources'].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="px-4 py-2.5 text-right font-medium"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {items.map((item) => (
              <ReportsGroupTableRow key={item.row.key ?? ''} {...item} />
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-border divide-y md:hidden">
        {items.map((item) => (
          <ReportsGroupCard key={item.row.key ?? ''} {...item} />
        ))}
      </ul>
    </>
  )
}

import { EmptyState, Panel } from '@/components/ui'
import {
  REPORTS_GROUP_DEFINITIONS,
  REPORTS_GROUP_LIMIT,
} from '@/constants/reports'
import type { ReportsGroupPanelProps } from '@/types/reports'
import { percentOf, reportsGroupHref } from '@/utils/reports'
import { ReportsGroupTable } from './ReportsGroupTable'

/** The messages of the reports window grouped by one property. */
export function ReportsGroupPanel({
  group,
  rows,
  windowLabel,
  searchParams,
}: Readonly<ReportsGroupPanelProps>) {
  const { title, description, icon: Icon } = REPORTS_GROUP_DEFINITIONS[group]
  const total = rows.reduce((sum, row) => sum + row.messages, 0)
  const items = rows.slice(0, REPORTS_GROUP_LIMIT).map((row) => ({
    row,
    share: percentOf(row.messages, total),
    href: reportsGroupHref(group, row.key, searchParams),
  }))
  return (
    <Panel
      icon={<Icon />}
      title={title}
      description={`${description} Most messages first, ${windowLabel}.`}
      flush
    >
      {rows.length === 0 ? (
        <EmptyState className="m-4">
          No messages reported in this window.
        </EmptyState>
      ) : (
        <ReportsGroupTable group={group} items={items} />
      )}
      {rows.length > items.length ? (
        <p className="border-border text-muted-foreground border-t px-4 py-3 text-xs">
          Showing the {String(items.length)} with most messages of{' '}
          {rows.length.toLocaleString('en-US')}.
        </p>
      ) : null}
    </Panel>
  )
}

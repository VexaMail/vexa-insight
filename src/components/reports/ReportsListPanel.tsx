import { PageSkeleton, Panel } from '@/components/ui'
import type { ReportsListPanelProps } from '@/types/reports'
import { FileText } from 'lucide-react'
import { Suspense } from 'react'
import ReportsTable from './ReportsTable'

/** The aggregate reports of the window, one row each. */
export function ReportsListPanel({
  windowLabel,
}: Readonly<ReportsListPanelProps>) {
  return (
    <Panel
      icon={<FileText />}
      title="Aggregate reports"
      description={`Newest first, ${windowLabel}. The status pill leads with the DMARC result, then says whether every message aligned on both SPF and DKIM; open a report for its sources and raw XML.`}
    >
      <Suspense fallback={<PageSkeleton />}>
        <ReportsTable />
      </Suspense>
    </Panel>
  )
}

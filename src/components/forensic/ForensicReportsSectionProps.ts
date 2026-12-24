import type { ForensicReportRow } from '@/types/forensic'

export type ForensicReportsSectionProps = {
  readonly domainId: number
  readonly rows: ForensicReportRow[]
}

import type { ReportsWindowFilter } from '@/types/reports'

/** "last 30 days, example.com only": the window and filters of a grouped view. */
export function describeReportsFilter(
  windowLabel: string,
  { org, domain }: Pick<ReportsWindowFilter, 'org' | 'domain'>,
): string {
  return [
    windowLabel,
    ...(domain ? [`${domain} only`] : []),
    ...(org ? [`reported by ${org}`] : []),
  ].join(', ')
}

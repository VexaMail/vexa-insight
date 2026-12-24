import type { SourcePeriodRow } from './SourcePeriodRow'

/** The report figures of a source, before the operator's review is joined. */
export type SourcePeriodTotals = Omit<SourcePeriodRow, 'verdict' | 'reviewedAt'>

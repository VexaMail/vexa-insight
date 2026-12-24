import { SOURCE_KIND_LABELS, SOURCE_VERDICT_LABELS } from '@/constants/domains'
import type { DomainSourceRow } from '@/types/domains'

/** The sending service, else the operator's verdict, else the reading. */
export function sourceClassLabel(
  row: Pick<DomainSourceRow, 'sender' | 'verdict' | 'kind'>,
): string {
  if (row.verdict === 'unauthorized') return SOURCE_VERDICT_LABELS.unauthorized
  if (row.sender) return row.sender.name
  return row.verdict
    ? SOURCE_VERDICT_LABELS[row.verdict]
    : SOURCE_KIND_LABELS[row.kind]
}

import type { AuthResultClause, DkimResultEvidence } from '@/types/message-test'
import { domainOfAddress } from '@/utils/mail-headers'

/** The trusted receiver's verdict for each DKIM signature it evaluated. */
export function readDkimResults(
  clauses: AuthResultClause[],
): DkimResultEvidence[] {
  return clauses
    .filter((clause) => clause.method === 'dkim')
    .map((clause) => ({
      domain:
        clause.properties['header.d']?.toLowerCase() ??
        domainOfAddress(clause.properties['header.i'] ?? null),
      selector: clause.properties['header.s']?.toLowerCase() ?? null,
      result: clause.result,
    }))
}

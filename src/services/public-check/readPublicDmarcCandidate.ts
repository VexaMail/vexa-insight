import type { PublicDmarcCandidate } from '../../types/public-check/PublicDmarcCandidate'
import { isDmarcRecord } from '../../utils/dmarc-record/isDmarcRecord'
import { parsePublicDmarcPolicy } from './parsePublicDmarcPolicy'

export function readPublicDmarcCandidate(
  records: string[][],
  source: string,
): PublicDmarcCandidate | null {
  const policies = records
    .map((parts) => parts.join(''))
    .filter((record) => isDmarcRecord(record))
  const record = policies[0] ?? ''
  return policies.length === 1 && parsePublicDmarcPolicy(record).valid
    ? { record, source }
    : null
}

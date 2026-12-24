import type { PublicCheck } from '../../types/public-check/PublicCheck'
import { readDmarcTags } from '../../utils/dmarc-record/readDmarcTags'
import { toSubdomainDmarcRecord } from '../../utils/dmarc-record/toSubdomainDmarcRecord'
import { buildPublishedDmarcCheck } from './buildPublishedDmarcCheck'

export function buildInheritedPublicDmarcCheck(
  record: string,
  source: string,
): PublicCheck {
  const tags = readDmarcTags(record)
  if (tags.has('np'))
    return {
      name: 'DMARC',
      status: 'unknown',
      points: null,
      summary: `Inherited DMARC candidate at ${source}.`,
      recommendation:
        'The record contains np=. Determining whether this author domain exists requires additional DNS evidence; its effective policy is not scored.',
      records: [record],
    }
  const check = buildPublishedDmarcCheck(toSubdomainDmarcRecord(record))
  return {
    ...check,
    summary: `Inherited DMARC from ${source}. ${check.summary}`,
    recommendation: `${check.recommendation} Policy discovered with the RFC 9989 DNS tree walk; legacy PSL-based receivers may differ.`,
    records: [record],
  }
}

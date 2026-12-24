import { readDmarcTags } from '../../utils/dmarc-record/readDmarcTags'

/** Names the published policy when `t=y` makes receivers apply a lower one. */
export function describePublicTestMode(
  record: string,
  applied: string | null,
): string {
  const published = readDmarcTags(record).get('p')?.toLowerCase()
  return published === undefined || published === applied
    ? ''
    : `, in test mode (t=y, published p=${published})`
}

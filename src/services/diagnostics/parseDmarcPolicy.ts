import { readDmarcTags, toEffectiveDmarcRecord } from '@/utils/dmarc-record'

/** The policy receivers apply, which `t=y` lowers; null without a `p` tag. */
export function parseDmarcPolicy(dmarcRecord: string): string | null {
  const policy = readDmarcTags(toEffectiveDmarcRecord(dmarcRecord)).get('p')
  return policy?.toLowerCase() ?? null
}

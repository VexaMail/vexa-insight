import { optionalDmarcTagRules } from '@/constants/diagnostics'
import { readDmarcTags } from '@/utils/dmarc-record'

/** Percentage of mail the policy applies to; 100 without a valid `pct`. */
export function parseDmarcPct(dmarcRecord: string): number {
  const value = readDmarcTags(dmarcRecord).get('pct') ?? ''
  const valid = optionalDmarcTagRules.get('pct')?.pattern.test(value)
  return valid ? Number(value) : 100
}

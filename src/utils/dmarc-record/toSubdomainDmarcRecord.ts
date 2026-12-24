import { readDmarcTags } from './readDmarcTags'

/** A parent's record as it applies to a subdomain: `sp`, when set, is the `p`. */
export function toSubdomainDmarcRecord(record: string): string {
  const policy = readDmarcTags(record).get('sp')
  if (policy === undefined) return record
  return record.replace(/(^|;)\s*p\s*=[^;]*/i, `$1 p=${policy}`)
}

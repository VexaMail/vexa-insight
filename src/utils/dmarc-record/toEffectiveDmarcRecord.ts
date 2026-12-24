import { readDmarcTags } from './readDmarcTags'

/**
 * The record receivers act on: `t=y` asks them to apply `p` one level lower
 * (RFC 9989, section 4.7). Any other record is returned as it is.
 */
export function toEffectiveDmarcRecord(record: string): string {
  const tags = readDmarcTags(record)
  if (tags.get('t')?.toLowerCase() !== 'y') return record
  const policy = tags.get('p')?.toLowerCase()
  if (policy !== 'reject' && policy !== 'quarantine') return record
  const effective = policy === 'reject' ? 'quarantine' : 'none'
  return record.replace(/(^|;)\s*p\s*=[^;]*/i, `$1 p=${effective}`)
}

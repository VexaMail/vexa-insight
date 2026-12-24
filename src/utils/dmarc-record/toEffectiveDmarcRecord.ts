import { findDmarcPolicyDamage } from './findDmarcPolicyDamage'
import { hasDmarcRua } from './hasDmarcRua'
import { readDmarcTags } from './readDmarcTags'

/**
 * The record receivers act on (RFC 9989). Damaged policy tags with a valid
 * `rua` count as `p=none` (section 4.10.1), and `t=y` asks to apply `p` one
 * level lower (section 4.7). Any other record is returned as it is.
 */
export function toEffectiveDmarcRecord(record: string): string {
  const tags = readDmarcTags(record)
  if (findDmarcPolicyDamage(record) !== null) {
    if (!hasDmarcRua(record)) return record
    const kept = [...tags].filter(
      ([name]) => !['v', 'p', 'sp', 'np', 't'].includes(name),
    )
    return [
      'v=DMARC1',
      'p=none',
      ...kept.map(([name, value]) => `${name}=${value}`),
    ].join('; ')
  }
  if (tags.get('t')?.toLowerCase() !== 'y') return record
  const policy = tags.get('p')?.toLowerCase()
  if (policy !== 'reject' && policy !== 'quarantine') return record
  const effective = policy === 'reject' ? 'quarantine' : 'none'
  return record.replace(/(^|;)\s*p\s*=[^;]*/i, `$1 p=${effective}`)
}

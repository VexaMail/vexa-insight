import {
  findDmarcPolicyDamage,
  hasDmarcRua,
  isDmarcRecord,
} from '@/utils/dmarc-record'

/**
 * What makes receivers ignore a DMARC record; empty when they apply it. What
 * they read differently than written is a note, see `extractDmarcNotes`.
 */
export function extractDmarcErrors(dmarcRecord: string): string[] {
  if (!isDmarcRecord(dmarcRecord)) return ['Record must start with v=DMARC1.']

  const names = dmarcRecord
    .split(';')
    .filter((part) => part.includes('='))
    .map((part) => part.slice(0, part.indexOf('=')).trim().toLowerCase())
  const repeated = names.filter((name, index) => names.indexOf(name) !== index)
  const errors = [...new Set(repeated)].map(
    (name) => `Duplicate tag "${name}".`,
  )

  const damage = findDmarcPolicyDamage(dmarcRecord)
  if (damage !== null && !hasDmarcRua(dmarcRecord)) errors.push(damage)
  return errors
}

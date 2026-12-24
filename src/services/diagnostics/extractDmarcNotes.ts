import { optionalDmarcTagRules } from '@/constants/diagnostics'
import {
  findDmarcPolicyDamage,
  hasDmarcRua,
  readDmarcTags,
} from '@/utils/dmarc-record'
import { VALID_DMARC_TAGS } from './validDmarcTags'

/**
 * What receivers skip or read differently without rejecting the record
 * (RFC 9989, sections 4.8 and 4.10.1). Often a typo, so worth showing.
 */
export function extractDmarcNotes(dmarcRecord: string): string[] {
  const damage = findDmarcPolicyDamage(dmarcRecord)
  const notes =
    damage !== null && hasDmarcRua(dmarcRecord)
      ? [`${damage} Receivers apply p=none instead.`]
      : []
  for (const part of dmarcRecord.split(';').map((text) => text.trim())) {
    if (part !== '' && !part.includes('=')) {
      notes.push(`"${part}" is not a tag=value pair; receivers ignore it.`)
    }
  }
  for (const [name, value] of readDmarcTags(dmarcRecord)) {
    if (!VALID_DMARC_TAGS.has(name)) {
      notes.push(`Unknown tag "${name}"; receivers ignore it.`)
    }
    const rule = optionalDmarcTagRules.get(name)
    if (rule && !rule.pattern.test(value)) {
      notes.push(
        `Invalid ${name} value "${value}"; receivers read it as ${name}=${rule.fallback}.`,
      )
    }
  }
  return notes
}

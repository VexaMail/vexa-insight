import { readDmarcTags } from '@/utils/dmarc-record'
import { VALID_DMARC_TAGS } from './validDmarcTags'

/**
 * Tags receivers skip without rejecting the record: unknown names, and `t` or
 * `psd` values outside their set, which count as the default (RFC 9989,
 * section 4.8). Often a typo, so worth showing.
 */
export function extractDmarcNotes(dmarcRecord: string): string[] {
  const notes: string[] = []
  for (const [name, value] of readDmarcTags(dmarcRecord)) {
    if (!VALID_DMARC_TAGS.has(name)) {
      notes.push(`Unknown tag "${name}"; receivers ignore it.`)
    }
    if (name === 't' && !/^[yn]$/i.test(value)) {
      notes.push(`Invalid t value "${value}"; receivers read it as t=n.`)
    }
    if (name === 'psd' && !/^[ynu]$/i.test(value)) {
      notes.push(`Invalid psd value "${value}"; receivers read it as psd=u.`)
    }
  }
  return notes
}

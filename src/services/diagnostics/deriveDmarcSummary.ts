import type { DmarcSummary } from '@/types/diagnostics'
import { isDmarcRecord } from '@/utils/dmarc-record'
import { extractDmarcErrors } from './extractDmarcErrors'
import { extractDmarcNotes } from './extractDmarcNotes'
import { parseDmarcPolicy } from './parseDmarcPolicy'
import { parseDmarcTags } from './parseDmarcTags'

/**
 * Interprets the TXT records at `_dmarc`. Unrelated ones, such as the answer of
 * a wildcard record, are skipped; a misspelt DMARC record is kept to report it.
 */
export function deriveDmarcSummary(dmarcTxt: string[][]): DmarcSummary {
  const candidates = dmarcTxt
    .map((parts) => parts.join(''))
    .filter((record) => /dmarc/i.test(record))
  const records = candidates.filter((record) => isDmarcRecord(record))
  if (records.length > 1) {
    return {
      dmarc: records.join('\n'),
      dmarcPolicy: null,
      dmarcWarnings: [
        `${String(records.length)} DMARC records are published; receivers discard them all.`,
      ],
      dmarcValid: false,
      dmarcTags: [],
    }
  }
  const dmarc = records[0] ?? candidates[0] ?? null
  const errors = dmarc ? extractDmarcErrors(dmarc) : []
  const notes = dmarc ? extractDmarcNotes(dmarc) : []
  return {
    dmarc,
    dmarcPolicy: dmarc ? parseDmarcPolicy(dmarc) : null,
    dmarcWarnings: [...errors, ...notes],
    dmarcValid: dmarc !== null && errors.length === 0,
    dmarcTags: dmarc ? parseDmarcTags(dmarc) : [],
  }
}

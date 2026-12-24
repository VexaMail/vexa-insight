import type { DmarcSummary } from '@/types/diagnostics'
import { extractDmarcErrors } from './extractDmarcErrors'
import { extractDmarcNotes } from './extractDmarcNotes'
import { parseDmarcPolicy } from './parseDmarcPolicy'
import { parseDmarcTags } from './parseDmarcTags'

/** Joins and interprets the _dmarc TXT record. */
export function deriveDmarcSummary(dmarcTxt: string[][]): DmarcSummary {
  const dmarcFlat = dmarcTxt.flat().join('')
  const dmarc = dmarcFlat.length > 0 ? dmarcFlat : null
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

import type {
  SpfMechanismTerm,
  SpfModifierTerm,
  SpfParsedRecord,
} from '@/types/diagnostics'
import { parseSpfTerm } from './parseSpfTerm'
import { SpfAbort } from './SpfAbort'

/**
 * Parses a whole record before any of it is evaluated, so a syntax error
 * anywhere is a permerror even past a matching mechanism (RFC 7208 4.6).
 * `exp` is validated for duplicates but never fetched.
 */
export function parseSpfRecord(record: string): SpfParsedRecord {
  const terms = record.trim().split(/\s+/).slice(1).map(parseSpfTerm)
  const modifiers = terms.filter(
    (term): term is SpfModifierTerm => term.kind === 'modifier',
  )
  for (const name of ['redirect', 'exp']) {
    if (modifiers.filter((term) => term.name === name).length > 1) {
      throw new SpfAbort('permerror', `More than one ${name}= modifier`)
    }
  }
  return {
    mechanisms: terms.filter(
      (term): term is SpfMechanismTerm => term.kind === 'mechanism',
    ),
    redirect: modifiers.find((term) => term.name === 'redirect')?.value ?? null,
  }
}

import type { SpfQualifier, SpfTermParts } from '@/types/diagnostics'

/**
 * Splits one SPF term into qualifier, name and argument. Names are not case
 * sensitive (RFC 7208 4.6.1), so the name comes back in lower case. It does not
 * judge the term: a misspelled name is returned as written.
 */
export function readSpfTerm(raw: string): SpfTermParts {
  const match = /^([+\-~?]?)([a-z][\w.-]*)([:/=].*)?$/i.exec(raw)
  return {
    raw,
    qualifier: (match?.[1] ?? '') as SpfQualifier,
    name: match?.[2]?.toLowerCase() ?? '',
    rest: match?.[3] ?? '',
  }
}

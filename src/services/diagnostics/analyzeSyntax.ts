import type { SpfCheckResult } from '@/types/diagnostics'
import { findSpfAllTerm, isSpfRecord, readSpfTerms } from '@/utils/spf'
import { readSpfSyntaxError } from './readSpfSyntaxError'

export function analyzeSyntax(
  spf: string,
  allSpfRecords: string[],
): SpfCheckResult[] {
  const checks: SpfCheckResult[] = []

  const syntaxError = isSpfRecord(spf)
    ? readSpfSyntaxError(spf)
    : 'Record does not start with v=spf1'
  checks.push({
    name: 'Valid SPF record',
    passed: syntaxError === null,
    detail:
      syntaxError === null
        ? 'Record starts with v=spf1 and every term can be read.'
        : `${syntaxError}.`,
  })

  checks.push({
    name: 'Single SPF record',
    passed: allSpfRecords.length === 1,
    detail:
      allSpfRecords.length === 1
        ? 'Only one SPF record found.'
        : `${String(allSpfRecords.length)} SPF records found. Only one is allowed per domain.`,
  })

  const hasAllMechanism = findSpfAllTerm(spf) !== null
  // Without `all`, the redirected record decides for every other sender.
  const redirects = readSpfTerms(spf).some((term) => term.name === 'redirect')
  checks.push({
    name: 'Contains "all" mechanism',
    passed: hasAllMechanism || redirects,
    detail: hasAllMechanism
      ? 'Record contains an "all" mechanism.'
      : redirects
        ? 'The record it redirects to decides, so it needs no "all" mechanism.'
        : 'No "all" mechanism found. SPF record should end with -all or ~all.',
  })

  return checks
}

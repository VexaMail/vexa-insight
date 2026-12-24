import { dmarcCandidateConstants } from './constants/dmarcCandidateConstants'
import { hasReportExtension } from './hasReportExtension'

/**
 * Returns true if filename has a DMARC-like extension or contains a DMARC hint.
 */
export function filenameLooksLikeDmarc(filename: string): boolean {
  if (hasReportExtension(filename)) return true
  const lower = filename.toLowerCase()
  return dmarcCandidateConstants.filenameHints.some((hint: string) =>
    lower.includes(hint),
  )
}

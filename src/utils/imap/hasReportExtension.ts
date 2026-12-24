import { dmarcCandidateConstants } from './constants/dmarcCandidateConstants'

/** Whether a filename ends in one of the extensions reports are sent with. */
export function hasReportExtension(filename: string): boolean {
  const lower = filename.toLowerCase()
  return dmarcCandidateConstants.extensions.some((extension) =>
    lower.endsWith(extension),
  )
}

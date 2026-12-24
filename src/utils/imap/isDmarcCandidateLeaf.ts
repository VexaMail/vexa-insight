import { filenameLooksLikeDmarc } from './filenameLooksLikeDmarc'
import { hasReportExtension } from './hasReportExtension'
import { isAcceptedDmarcContentType } from './isAcceptedDmarcContentType'
import { isExcludedDmarcType } from './isExcludedDmarcType'

/**
 * Whether a leaf MIME part looks like a DMARC report. A report extension is
 * enough, since senders label the same file in many ways; without one, both
 * the content type and any filename must look like a report.
 */
export function isDmarcCandidateLeaf(
  contentType: string,
  filename: string | null,
): boolean {
  if (isExcludedDmarcType(contentType)) return false
  if (filename !== null && hasReportExtension(filename)) return true
  if (!isAcceptedDmarcContentType(contentType)) return false
  return filename === null || filenameLooksLikeDmarc(filename)
}

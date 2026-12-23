import type { DownloadCandidate } from '@/types/imap'
import { childPartPrefix } from './childPartPrefix'
import { getPartFilename } from './getPartFilename'
import { isDmarcCandidateLeaf } from './isDmarcCandidateLeaf'
import { isWalkableBodyPart } from './isWalkableBodyPart'
import { leafPartId } from './leafPartId'

/**
 * Recursively walks the MIME tree and returns the leaf parts that look like
 * DMARC report candidates (by content-type and filename).
 */
export function collectCandidateParts(
  bodyStructure: unknown,
  prefix = '',
): DownloadCandidate[] {
  if (!isWalkableBodyPart(bodyStructure)) return []

  const node = bodyStructure
  const children = node.childNodes

  if (children && children.length > 0) {
    return children.flatMap((child, i) =>
      collectCandidateParts(child, childPartPrefix(prefix, i + 1)),
    )
  }

  if (!isDmarcCandidateLeaf(node.type, getPartFilename(node))) return []

  return [{ partId: leafPartId(node, prefix), size: node.size }]
}

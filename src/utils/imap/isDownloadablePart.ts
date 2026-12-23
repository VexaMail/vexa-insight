import type { BodyStructurePart } from '@/types/imap'
import { MAX_ENCODED_PART_SIZE } from './maxEncodedPartSize'

/**
 * Whether a MIME part is small enough to download. Anyone can mail the report
 * mailbox, and a download is buffered whole. A part without a size is allowed.
 */
export function isDownloadablePart(node: BodyStructurePart): boolean {
  return node.size === undefined || node.size <= MAX_ENCODED_PART_SIZE
}

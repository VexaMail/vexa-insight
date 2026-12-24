import type { DownloadedPartsResult } from '@/types/imap'
import { describeMissingParts } from './describeMissingParts'
import { findMissingPartIds } from './findMissingPartIds'

/**
 * Throws when the server returned no content for a requested part, so an
 * incomplete download is retried instead of being taken for an unreadable mail.
 */
export function assertPartsDownloaded(
  parts: DownloadedPartsResult,
  partIds: readonly string[],
): void {
  const missing = findMissingPartIds(parts, partIds)
  if (missing.length > 0) throw new Error(describeMissingParts(missing))
}

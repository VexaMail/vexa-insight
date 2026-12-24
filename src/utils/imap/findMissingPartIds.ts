import type { DownloadedPartsResult } from '@/types/imap'

/** The requested parts for which the server returned no content. */
export function findMissingPartIds(
  parts: DownloadedPartsResult,
  partIds: readonly string[],
): string[] {
  return partIds.filter((id) => !parts[id]?.content)
}

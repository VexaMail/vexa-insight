import type { DownloadedPartsResult } from '@/types/imap'

/**
 * Throws when the server returned no content for a requested part, so an
 * incomplete download is retried instead of being taken for an unreadable mail.
 */
export function assertPartsDownloaded(
  parts: DownloadedPartsResult,
  partIds: readonly string[],
): void {
  const missing = partIds.filter((id) => !parts[id]?.content)
  if (missing.length === 0) return
  throw new Error(
    `the mail server returned no content for part ${missing.join(', ')}`,
  )
}

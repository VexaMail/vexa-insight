import { MAX_KEPT_MAIL_TOTAL_BYTES } from '@/constants/ingest'
import { getDb, unparsedMessageParts } from '@/lib/db'
import type { DownloadedPartsResult } from '@/types/imap'
import { keepableParts } from '@/utils/imap'
import { eq } from 'drizzle-orm'
import { getKeptMailBytes } from './getKeptMailBytes'

/**
 * Stores the attachments of an unreadable message in place of the ones kept
 * before. Nothing changes when they do not fit in the size limits.
 */
export function keepUnparsedParts(
  unparsedMessageId: number,
  downloaded: DownloadedPartsResult,
): void {
  const parts = keepableParts(downloaded)
  const bytes = parts.reduce((sum, part) => sum + part.content.length, 0)
  if (bytes === 0) return
  if (getKeptMailBytes() + bytes > MAX_KEPT_MAIL_TOTAL_BYTES) return

  getDb().transaction((tx) => {
    tx.delete(unparsedMessageParts)
      .where(eq(unparsedMessageParts.unparsedMessageId, unparsedMessageId))
      .run()
    tx.insert(unparsedMessageParts)
      .values(parts.map((part) => ({ unparsedMessageId, ...part })))
      .run()
  })
}

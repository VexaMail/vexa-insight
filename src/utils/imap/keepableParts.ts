import { MAX_KEPT_MAIL_BYTES } from '@/constants/ingest'
import type { DownloadedPartsResult, KeptMailPart } from '@/types/imap'

/** The downloaded parts worth keeping: all of them, or none when too large. */
export function keepableParts(parts: DownloadedPartsResult): KeptMailPart[] {
  const kept: KeptMailPart[] = []
  let bytes = 0
  for (const [partId, part] of Object.entries(parts)) {
    if (!part?.content) continue
    bytes += part.content.length
    kept.push({ partId, content: part.content })
  }
  return bytes > MAX_KEPT_MAIL_BYTES ? [] : kept
}

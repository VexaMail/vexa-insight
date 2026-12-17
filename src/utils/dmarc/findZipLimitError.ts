import type { ProcessZipEntryInput } from '@/types/dmarc'
import { MAX_UNCOMPRESSED_SIZE } from './constants'
import { MAX_FILES_IN_ARCHIVE } from './maxFilesInArchive'

/** The refusal for an archive whose entries so far exceed a limit, else null. */
export function findZipLimitError(
  entries: ProcessZipEntryInput['entries'],
): Error | null {
  if (entries.length > MAX_FILES_IN_ARCHIVE) {
    return new Error(
      `ZIP contains too many files. Max ${String(MAX_FILES_IN_ARCHIVE)}.`,
    )
  }
  const total = entries.reduce((s, e) => s + e.uncompressedSize, 0)
  if (total > MAX_UNCOMPRESSED_SIZE) {
    return new Error(
      `ZIP uncompressed size too large. Possible zip bomb. Max ${String(MAX_UNCOMPRESSED_SIZE / 1024 / 1024)} MB.`,
    )
  }
  return null
}

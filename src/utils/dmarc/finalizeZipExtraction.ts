import { MAX_UNCOMPRESSED_SIZE } from './constants'
import { MAX_FILES_IN_ARCHIVE } from './maxFilesInArchive'
import { zipTooLargeError } from './zipTooLargeError'

export function finalizeZipExtraction(
  entries: { uncompressedSize: number }[],
  xmlBuffer: Buffer | null,
  resolve: (value: Buffer | null) => void,
  reject: (reason?: Error) => void,
) {
  if (entries.length > MAX_FILES_IN_ARCHIVE) {
    reject(
      new Error(
        `ZIP contains too many files (${String(entries.length)}). Max ${String(MAX_FILES_IN_ARCHIVE)}.`,
      ),
    )
    return
  }
  const total = entries.reduce((s, e) => s + e.uncompressedSize, 0)
  if (total > MAX_UNCOMPRESSED_SIZE) {
    reject(zipTooLargeError())
    return
  }
  resolve(xmlBuffer)
}

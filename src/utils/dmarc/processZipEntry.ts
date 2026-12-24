import type { ProcessZipEntryInput } from '@/types/dmarc'
import { findZipLimitError } from './findZipLimitError'
import { handleReadStream } from './handleReadStream'
import { isZipReportEntryName } from './isZipReportEntryName'

/** Record one zip entry's size and read it when it is the first report. */
export function processZipEntry({
  zipFile,
  entry,
  entries,
  maxUncompressedSize,
  setXmlBuffer,
  readNext,
  reject,
}: ProcessZipEntryInput): void {
  const isReport = isZipReportEntryName(entry.fileName)
  const isFirstReport = isReport && !entries.some((other) => other.isReport)
  entries.push({ uncompressedSize: entry.uncompressedSize, isReport })

  // Checked before inflating, over every entry so far: a stream that fails
  // moves on to the next entry, so a per-entry limit would not bound the work.
  // yauzl fails a stream that yields more bytes than its entry declares.
  const limitError = findZipLimitError(entries, maxUncompressedSize)
  if (limitError) {
    reject(limitError)
    return
  }

  if (!isFirstReport) {
    readNext()
    return
  }

  zipFile.openReadStream(
    entry,
    // Named `streamError` rather than `err`: yauzl only offers a callback here,
    // and `promise/prefer-await-to-callbacks` keys on the parameter name.
    (streamError: Error | null, stream: NodeJS.ReadableStream | undefined) => {
      handleReadStream(streamError, stream, setXmlBuffer, readNext)
    },
  )
}

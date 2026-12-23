import type { ProcessZipEntryInput } from '@/types/dmarc'
import { findZipLimitError } from './findZipLimitError'
import { handleReadStream } from './handleReadStream'
import { isUnsafeZipEntryName } from './isUnsafeZipEntryName'

/** Record one zip entry's size and read it when it is the XML we want. */
export function processZipEntry({
  zipFile,
  entry,
  entries,
  maxUncompressedSize,
  currentXmlBuffer,
  setXmlBuffer,
  readNext,
  reject,
}: ProcessZipEntryInput): void {
  entries.push({ uncompressedSize: entry.uncompressedSize })

  // Checked before inflating, over every entry so far: a stream that fails
  // moves on to the next entry, so a per-entry limit would not bound the work.
  // yauzl fails a stream that yields more bytes than its entry declares.
  const limitError = findZipLimitError(entries, maxUncompressedSize)
  if (limitError) {
    reject(limitError)
    return
  }

  if (isUnsafeZipEntryName(entry.fileName)) {
    readNext()
    return
  }

  const isXml = entry.fileName.toLowerCase().endsWith('.xml')
  if (!isXml || currentXmlBuffer !== null) {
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

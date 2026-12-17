import type { ProcessZipEntryInput } from '@/types/dmarc'
import { MAX_UNCOMPRESSED_SIZE } from './constants'
import { handleReadStream } from './handleReadStream'
import { isUnsafeZipEntryName } from './isUnsafeZipEntryName'
import { zipTooLargeError } from './zipTooLargeError'

/** Record one zip entry's size and read it when it is the XML we want. */
export function processZipEntry({
  zipFile,
  entry,
  entries,
  currentXmlBuffer,
  setXmlBuffer,
  readNext,
  reject,
}: ProcessZipEntryInput): void {
  entries.push({ uncompressedSize: entry.uncompressedSize })

  if (isUnsafeZipEntryName(entry.fileName)) {
    readNext()
    return
  }

  const isXml = entry.fileName.toLowerCase().endsWith('.xml')
  if (!isXml || currentXmlBuffer !== null) {
    readNext()
    return
  }

  // Checked before inflating: yauzl fails the stream when an entry yields more
  // bytes than it declares, so the declared size bounds the memory used.
  if (entry.uncompressedSize > MAX_UNCOMPRESSED_SIZE) {
    reject(zipTooLargeError())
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

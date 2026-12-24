import type { ProcessZipEntryInput } from '@/types/dmarc'
import yauzl from 'yauzl'
import { processZipEntry } from './processZipEntry'

export async function extractXmlFromZipImpl(
  fileContent: Buffer,
  maxUncompressedSize: number,
): Promise<Buffer | null> {
  let xmlBuffer: Buffer | null = null
  const entries: ProcessZipEntryInput['entries'] = []

  let zipFile: yauzl.ZipFile
  try {
    zipFile = await yauzl.fromBufferPromise(fileContent, { lazyEntries: true })
  } catch {
    return null
  }

  return new Promise<Buffer | null>((resolve, reject) => {
    // Surface yauzl's own validation errors (invalid filenames, malformed
    // archive structure, etc.) instead of letting them become uncaught
    // exceptions that leave the promise unsettled and hang the caller.
    zipFile.on('error', () => {
      resolve(null)
    })

    zipFile.on('entry', (entry: yauzl.Entry) => {
      processZipEntry({
        zipFile,
        entry,
        entries,
        maxUncompressedSize,
        setXmlBuffer: (buf) => {
          xmlBuffer = buf
        },
        readNext: () => {
          zipFile.readEntry()
        },
        reject,
      })
    })

    zipFile.on('end', () => {
      if (entries.filter((entry) => entry.isReport).length > 1) {
        // Storing the first one would silently lose the others.
        reject(
          new Error('ZIP contains several reports; add one file per report'),
        )
        return
      }
      resolve(xmlBuffer)
    })

    zipFile.readEntry()
  })
}

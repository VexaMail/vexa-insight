import { describe, expect, it, vi } from 'vitest'
import type yauzl from 'yauzl'
import { MAX_UNCOMPRESSED_SIZE } from '../src/utils/dmarc/constants'
import { processZipEntry } from '../src/utils/dmarc/processZipEntry'

describe('processZipEntry', () => {
  it.each([
    ['refuses an entry declared over the limit', [], 1, false],
    ['refuses an entry that passes the limit with earlier ones', [1], 0, false],
    ['reads an entry at the limit', [], 0, true],
  ])('%s without inflating first', (_name, earlier, over, isRead) => {
    const openReadStream = vi.fn()
    const reject = vi.fn()
    processZipEntry({
      zipFile: { openReadStream } as unknown as yauzl.ZipFile,
      entry: {
        fileName: 'report.xml',
        uncompressedSize: MAX_UNCOMPRESSED_SIZE + over,
      } as unknown as yauzl.Entry,
      entries: earlier.map((uncompressedSize) => ({
        uncompressedSize,
        isReport: false,
      })),
      maxUncompressedSize: MAX_UNCOMPRESSED_SIZE,
      setXmlBuffer: vi.fn(),
      readNext: vi.fn(),
      reject,
    })
    expect(openReadStream).toHaveBeenCalledTimes(isRead ? 1 : 0)
    expect(reject).toHaveBeenCalledTimes(isRead ? 0 : 1)
  })
})

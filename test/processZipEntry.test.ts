import { describe, expect, it, vi } from 'vitest'
import type yauzl from 'yauzl'
import { MAX_UNCOMPRESSED_SIZE } from '../src/utils/dmarc/constants'
import { processZipEntry } from '../src/utils/dmarc/processZipEntry'

describe('processZipEntry', () => {
  it.each([
    ['refuses an entry declared over the limit', 1, 0, 1],
    ['reads an entry at the limit', 0, 1, 0],
  ])('%s without inflating first', (_name, over, opened, rejected) => {
    const openReadStream = vi.fn()
    const reject = vi.fn()
    processZipEntry({
      zipFile: { openReadStream } as unknown as yauzl.ZipFile,
      entry: {
        fileName: 'report.xml',
        uncompressedSize: MAX_UNCOMPRESSED_SIZE + over,
      } as yauzl.Entry,
      entries: [],
      currentXmlBuffer: null,
      setXmlBuffer: vi.fn(),
      readNext: vi.fn(),
      reject,
    })
    expect(openReadStream).toHaveBeenCalledTimes(opened)
    expect(reject).toHaveBeenCalledTimes(rejected)
  })
})

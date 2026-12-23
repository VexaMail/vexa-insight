import { MAX_UNCOMPRESSED_SIZE } from './constants'
import { extractXmlFromZipImpl } from './extractXmlFromZipImpl'

export async function extractXmlFromZip(
  fileContent: Buffer,
  maxUncompressedSize = MAX_UNCOMPRESSED_SIZE,
): Promise<Buffer | null> {
  return extractXmlFromZipImpl(fileContent, maxUncompressedSize)
}

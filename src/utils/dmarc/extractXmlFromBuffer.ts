import type { InflateBudget } from '@/types/dmarc'
import { MAX_UNCOMPRESSED_SIZE } from './constants'
import { extractXmlFromZip } from './extractXmlFromZip'
import { gunzipWithinBudget } from './gunzipWithinBudget'

/**
 * Extracts XML bytes from a buffer (ZIP, GZIP, or plain XML).
 * Enforces size limits and zip-bomb protection, and takes the extracted size
 * off the budget.
 * @returns XML buffer or null if format not supported or the budget is spent
 */
export async function extractXmlFromBuffer(
  fileContent: Buffer,
  filename: string,
  budget: InflateBudget = { remaining: MAX_UNCOMPRESSED_SIZE },
): Promise<Buffer | null> {
  if (budget.remaining <= 0) return null
  const lower = filename.toLowerCase()
  let xml: Buffer | null = null
  if (lower.endsWith('.zip')) {
    xml = await extractXmlFromZip(fileContent, budget.remaining)
  } else if (lower.endsWith('.gz') || lower.endsWith('.gzip')) {
    xml = gunzipWithinBudget(fileContent, budget)
  } else if (lower.endsWith('.xml')) {
    xml = fileContent
  }
  budget.remaining -= xml?.length ?? 0
  return xml
}

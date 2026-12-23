import type { InflateBudget } from '@/types/dmarc'
import { gunzipSync } from 'node:zlib'

/** The gunzipped bytes, or null when corrupt or larger than the budget. */
export function gunzipWithinBudget(
  content: Buffer,
  budget: InflateBudget,
): Buffer | null {
  try {
    return gunzipSync(content, { maxOutputLength: budget.remaining })
  } catch (err) {
    // That much was inflated before zlib gave up, so it counts as spent.
    if ((err as NodeJS.ErrnoException).code === 'ERR_BUFFER_TOO_LARGE') {
      budget.remaining = 0
    }
    return null
  }
}

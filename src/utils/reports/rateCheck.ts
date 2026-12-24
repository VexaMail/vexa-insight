import type { RateCheck } from '@/types/reports'
import { formatPercent } from '@/utils/format'
import { partialPercentOf } from './partialPercentOf'
import { rateVerdict } from './rateVerdict'

/** The figure, pill and accent of one alignment-rate tile. */
export function rateCheck(part: number, total: number): RateCheck {
  const verdict = rateVerdict(part, total)
  return {
    value:
      total === 0 ? 'No data' : formatPercent(partialPercentOf(part, total)),
    verdict,
    accent: verdict?.tone ?? 'unknown',
  }
}

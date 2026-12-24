import { SNDS_COMPLAINT_RATE_FIELDS } from '@/constants/snds'
import { pickSndsField } from './pickSndsField'

/**
 * Whether a stored source row gave its complaint rate as "< 0.1%", a limit
 * rather than a measured value.
 */
export function isSndsRateUpperBound(raw: string): boolean {
  const record = JSON.parse(raw) as Record<string, unknown>
  const rate = pickSndsField(record, SNDS_COMPLAINT_RATE_FIELDS)
  return typeof rate === 'string' && rate.trim().startsWith('<')
}

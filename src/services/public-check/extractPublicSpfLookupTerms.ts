import { extractSpfEffectiveLookupMechanisms } from '../diagnostics/extractSpfEffectiveLookupMechanisms'
import { getEvaluatedPublicSpfRecord } from './getEvaluatedPublicSpfRecord'

export function extractPublicSpfLookupTerms(record: string): string[] {
  return extractSpfEffectiveLookupMechanisms(
    getEvaluatedPublicSpfRecord(record).toLowerCase(),
  )
}

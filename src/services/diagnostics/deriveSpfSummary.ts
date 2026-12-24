import type { SpfSummary, SpfTreeNode } from '@/types/diagnostics'
import { isSpfRecord } from '@/utils/spf'
import { analyzeSpfRecord } from './analyzeSpfRecord'
import { extractSpfWarning } from './extractSpfWarning'
import { findSpfPermerror } from './findSpfPermerror'

/**
 * Picks and validates the SPF record among the apex TXT records. The lookup
 * tree is cached for a few minutes, so one built from an earlier record is
 * left out rather than held against the current one.
 */
export function deriveSpfSummary(
  txtRecords: string[][],
  spfTree: SpfTreeNode | null = null,
): SpfSummary {
  const allTxt = txtRecords.map((r) => r.join(''))
  const allSpfRecords = allTxt.filter(isSpfRecord)
  const spf = allSpfRecords[0] ?? null
  if (spf === null) {
    return {
      spf,
      spfValid: false,
      spfWarning: null,
      spfValidationCategories: analyzeSpfRecord(null, []),
    }
  }
  const tree = spfTree?.record === spf ? spfTree : null
  const permerror = findSpfPermerror(spf, allSpfRecords, tree)
  return {
    spf,
    spfValid: permerror === null,
    spfWarning: permerror ?? extractSpfWarning(spf),
    spfValidationCategories: analyzeSpfRecord(spf, allSpfRecords, tree),
  }
}

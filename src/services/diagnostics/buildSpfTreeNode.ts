import type { SpfTreeBuildState, SpfTreeNode } from '@/types/diagnostics'
import { createSpfTreeLeaf } from './createSpfTreeLeaf'
import { expandSpfRecord } from './expandSpfRecord'
import { extractSpfRecordFromTxt } from './extractSpfRecordFromTxt'
import { markDnsLookupFailure } from './markDnsLookupFailure'
import { resolveTxtOrNull } from './resolveTxtOrNull'
import { SPF_TREE_MAX_NODES } from './spfTreeMaxNodes'

/**
 * Recursively resolves the SPF include/redirect tree for a domain.
 * Returns null when the total-node budget is exhausted.
 */
export async function buildSpfTreeNode(
  domain: string,
  depth: number,
  state: SpfTreeBuildState,
): Promise<SpfTreeNode | null> {
  if (state.nodeCount >= SPF_TREE_MAX_NODES) return null
  state.nodeCount += 1

  const normalized = domain.toLowerCase()
  if (state.ancestors.has(normalized)) {
    return createSpfTreeLeaf(normalized, 'cycle')
  }
  if (state.isAllowedTarget && !state.isAllowedTarget(normalized)) {
    return createSpfTreeLeaf(normalized, 'missing')
  }

  const txtRecords = await resolveTxtOrNull(normalized)
  if (txtRecords === null) {
    markDnsLookupFailure(normalized)
    return createSpfTreeLeaf(normalized, 'unresolved')
  }
  const record = extractSpfRecordFromTxt(txtRecords)
  if (record === null) {
    return createSpfTreeLeaf(normalized, 'missing')
  }
  state.ancestors.add(normalized)
  const node = await expandSpfRecord(
    { domain: normalized, record, depth },
    state,
    buildSpfTreeNode,
  )
  state.ancestors.delete(normalized)
  return node
}

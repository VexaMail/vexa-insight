import type { SpfTreeNode } from '@/types/diagnostics'

/** A tree node with no record to expand: a loop, no SPF, or a failed lookup. */
export function createSpfTreeLeaf(
  domain: string,
  reason: 'cycle' | 'missing' | 'unresolved',
): SpfTreeNode {
  return {
    domain,
    record: null,
    mechanisms: [],
    children: [],
    lookupCount: 0,
    missingRecord: reason !== 'cycle',
    lookupFailed: reason === 'unresolved',
    cycleDetected: reason === 'cycle',
    exceedsLookupLimit: false,
    ignoredRedirect: null,
    macroMechanisms: [],
  }
}

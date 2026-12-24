import type { SpfTreeNode } from '@/types/diagnostics'
import { readSpfSyntaxError } from './readSpfSyntaxError'
import { SPF_LOOKUP_LIMIT } from './spfLookupLimit'

/**
 * The first reason in an SPF tree that makes receivers answer permerror (RFC
 * 7208 4.6.4, 5.2 and 6.1), or null. A target whose lookup failed is not one:
 * the resolver gave no answer, so nothing is known about its record.
 */
export function findSpfTreeProblem(node: SpfTreeNode): string | null {
  if (node.exceedsLookupLimit) {
    return `The record needs ${String(node.lookupCount)} DNS lookups, more than the ${String(SPF_LOOKUP_LIMIT)} allowed.`
  }
  if (node.cycleDetected) return `${node.domain} includes itself.`
  if (node.missingRecord && node.lookupFailed !== true) {
    return `${node.domain} is referenced but publishes no SPF record.`
  }
  const syntaxError =
    node.record === null ? null : readSpfSyntaxError(node.record)
  if (syntaxError !== null) {
    return `The record of ${node.domain} has an error. ${syntaxError}.`
  }
  for (const child of node.children) {
    const problem = findSpfTreeProblem(child)
    if (problem !== null) return problem
  }
  return null
}

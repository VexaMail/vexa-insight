import type { SpfTreeNode } from '@/types/diagnostics'
import { findSpfTreeProblem } from './findSpfTreeProblem'
import { readSpfSyntaxError } from './readSpfSyntaxError'

/**
 * Why receivers answer permerror for a published SPF record, or null when they
 * can evaluate it. Without a resolved tree only the record itself is judged.
 */
export function findSpfPermerror(
  record: string,
  allSpfRecords: readonly string[],
  tree: SpfTreeNode | null,
): string | null {
  if (allSpfRecords.length > 1) {
    return 'Multiple SPF records found. Only one is allowed per domain — this will cause a PermError.'
  }
  const syntaxError = readSpfSyntaxError(record)
  const problem =
    syntaxError === null ? tree && findSpfTreeProblem(tree) : `${syntaxError}.`
  return problem === null ? null : `${problem} Receivers return a PermError.`
}

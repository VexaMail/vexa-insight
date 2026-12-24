/** Empty traversal state for one `buildSpfTreeNode` run. */
export function freshSpfTreeState() {
  return { ancestors: new Set<string>(), nodeCount: 0 }
}

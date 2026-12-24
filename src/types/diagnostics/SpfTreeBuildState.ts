export type SpfTreeBuildState = {
  /**
   * Domains being expanded, from the root down to the current one. Meeting one
   * again is a loop; a record included twice is not, and counts twice.
   */
  ancestors: Set<string>
  nodeCount: number
  /**
   * When set, a target it rejects is not resolved and shows as a missing
   * record. The planner uses it so a record typed by a user, or any record it
   * includes, cannot make the server resolve names on its own network.
   */
  readonly isAllowedTarget?: (domain: string) => boolean
}

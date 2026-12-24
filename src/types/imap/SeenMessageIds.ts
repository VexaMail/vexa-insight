/** The Message-IDs of a chunk that an earlier poll already dealt with. */
export type SeenMessageIds = {
  processedIdsSet: Set<string>
  unparsedIdsSet: Set<string>
}

/** Why an incomplete download is tried again. */
export function describeMissingParts(partIds: readonly string[]): string {
  return `the mail server returned no content for part ${partIds.join(', ')}`
}

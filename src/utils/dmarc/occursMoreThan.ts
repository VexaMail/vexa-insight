/** Whether `needle` occurs more than `limit` times; stops at the first excess. */
export function occursMoreThan(
  text: string,
  needle: string,
  limit: number,
): boolean {
  let found = 0
  let at = text.indexOf(needle)
  while (at !== -1) {
    found += 1
    if (found > limit) return true
    at = text.indexOf(needle, at + needle.length)
  }
  return false
}

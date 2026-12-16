/** RFC 7208 section 7.3: drop leftmost labels until the name fits 253 octets. */
export function truncateSpfDomain(name: string): string {
  let truncated = name.replace(/\.$/, '')
  while (truncated.length > 253 && truncated.includes('.')) {
    truncated = truncated.slice(truncated.indexOf('.') + 1)
  }
  return truncated
}

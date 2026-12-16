/** A DNS name without its root dot, lowercased. */
export function stripSpfTrailingDot(name: string): string {
  return name.replace(/\.$/, '').toLowerCase()
}

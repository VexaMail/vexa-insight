/** The UTF-16 variant a byte order mark announces, else null. */
export function detectUtf16(content: Buffer): 'utf-16be' | 'utf-16le' | null {
  if (content[0] === 0xff && content[1] === 0xfe) return 'utf-16le'
  if (content[0] === 0xfe && content[1] === 0xff) return 'utf-16be'
  return null
}

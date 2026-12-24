import { SpfAbort } from './SpfAbort'

/**
 * RFC 7208 section 7.3 transformers: split on the delimiters (default `.`),
 * reverse when `r` is given, keep the rightmost `digits` parts, rejoin on `.`.
 */
export function transformSpfMacroValue(
  value: string,
  digits: string,
  reverse: boolean,
  delimiters: string,
): string {
  let parts = [value]
  for (const delimiter of delimiters || '.') {
    parts = parts.flatMap((part) => part.split(delimiter))
  }
  if (reverse) parts.reverse()
  if (digits === '') return parts.join('.')
  const keep = Number(digits)
  if (keep === 0) {
    throw new SpfAbort('permerror', 'A macro cannot keep zero labels')
  }
  return parts.slice(-keep).join('.')
}

import { skipComment } from './skipComment'

/**
 * A structured header value (RFC 5322) without its comments and with each
 * quoted string passed through `quoted`. Both hold free text, often the
 * sender's, that must not be read as syntax. A quote that never closes is kept
 * as an ordinary character.
 */
export function cleanHeaderValue(
  value: string,
  quoted: (text: string) => string,
): string {
  let clean = ''
  let index = 0
  while (index < value.length) {
    if (value[index] === '(') {
      index = skipComment(value, index)
      clean += ' '
      continue
    }
    const quotedString = /"((?:\\[\s\S]|[^"\\])*)"/y
    quotedString.lastIndex = index
    const match = quotedString.exec(value)
    clean += match
      ? quoted((match[1] ?? '').replace(/\\([\s\S])/g, '$1'))
      : value.charAt(index)
    index += match ? match[0].length : 1
  }
  return clean
}

/**
 * The index just after the header comment (RFC 5322) that opens at `start`,
 * nested ones included; the end of the value when it never closes.
 */
export function skipComment(value: string, start: number): number {
  let depth = 0
  for (let index = start; index < value.length; index += 1) {
    const char = value[index]
    if (char === '\\') index += 1
    else if (char === '(') depth += 1
    else if (char === ')') depth -= 1
    if (depth === 0) return index + 1
  }
  return value.length
}

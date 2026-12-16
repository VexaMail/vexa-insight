/**
 * Whether a name is a multi-label domain SPF can query: labels of 1 to 63
 * octets, 253 in total, and a top label that is not all digits. Characters are
 * not restricted, since macros legitimately expand local-parts into labels.
 */
export function isValidSpfDomain(name: string): boolean {
  const normalized = name.replace(/\.$/, '')
  const labels = normalized.split('.')
  return (
    normalized.length <= 253 &&
    labels.length >= 2 &&
    labels.every((label) => label.length >= 1 && label.length <= 63) &&
    !/^\d+$/.test(labels.at(-1) ?? '')
  )
}

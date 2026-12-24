/** Explains whether the record belongs to a public suffix, such as a TLD. */
export function describePsdTag(value: string): string {
  const v = value.toLowerCase()
  if (v === 'y') {
    return 'This domain is a public suffix: other organizations register names under it.'
  }
  if (v === 'n') {
    return 'This domain is not a public suffix. It is the organizational domain for itself and its subdomains.'
  }
  return 'Does not say whether this domain is a public suffix, so receivers work it out from DNS.'
}

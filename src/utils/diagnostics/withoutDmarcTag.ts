/** The same DMARC record without one tag. */
export function withoutDmarcTag(record: string, tag: string): string {
  return record
    .split(';')
    .filter((part) => part.split('=')[0]?.trim().toLowerCase() !== tag)
    .join(';')
}

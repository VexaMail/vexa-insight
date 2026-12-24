/** The tags of a DMARC record by lower-cased name, values as published. */
export function readDmarcTags(record: string): Map<string, string> {
  return new Map(
    record
      .split(';')
      .filter((part) => part.includes('='))
      .map((part) => {
        const index = part.indexOf('=')
        return [
          part.slice(0, index).trim().toLowerCase(),
          part.slice(index + 1).trim(),
        ]
      }),
  )
}

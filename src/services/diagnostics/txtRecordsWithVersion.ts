/** The TXT records at a name that carry a protocol's version tag. */
export function txtRecordsWithVersion(
  records: string[][],
  version: RegExp,
): string[] {
  return records
    .map((parts) => parts.join('').trim())
    .filter((record) => version.test(record))
}

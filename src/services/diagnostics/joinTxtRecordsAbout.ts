/**
 * The text of the TXT records that mention a protocol, '' without any. A
 * wildcard TXT record answers every name below its domain, so other text at a
 * protocol's name means that the protocol is not configured.
 */
export function joinTxtRecordsAbout(
  records: string[][],
  keyword: RegExp,
): string {
  return records
    .map((parts) => parts.join(''))
    .filter((record) => keyword.test(record))
    .join('')
}

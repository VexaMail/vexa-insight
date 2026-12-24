/** Whether a TXT record is a DMARC record; receivers discard any other one. */
export function isDmarcRecord(record: string): boolean {
  return /^\s*v\s*=\s*DMARC1\s*(?:;|$)/.test(record)
}

/** Whether a TXT value is an SPF record. The version is not case sensitive. */
export function isSpfRecord(txt: string): boolean {
  return /^v=spf1(?: |$)/i.test(txt)
}

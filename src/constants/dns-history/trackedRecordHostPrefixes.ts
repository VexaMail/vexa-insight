/** What each tracked record kind puts before the domain name it is looked up at. */
export const trackedRecordHostPrefixes: Readonly<Record<string, string>> = {
  spf: '',
  mx: '',
  dmarc: '_dmarc.',
  mta_sts: '_mta-sts.',
  tls_rpt: '_smtp._tls.',
  bimi: 'default._bimi.',
}

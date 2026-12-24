export const VALID_DMARC_TAGS = new Set([
  'v',
  'p',
  'sp',
  'rua',
  'ruf',
  'adkim',
  'aspf',
  'pct',
  'fo',
  'rf',
  'ri',
  // Added by RFC 9989.
  'np',
  'psd',
  't',
])

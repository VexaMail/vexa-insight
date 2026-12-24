/** Reading of each group of the "By result" view. */
export const REPORTS_RESULT_LABELS: Readonly<Record<string, string>> = {
  both: 'Aligned on SPF and DKIM',
  dkim: 'Aligned on DKIM only',
  spf: 'Aligned on SPF only',
  none: 'Failed DMARC, no action taken',
  quarantine: 'Failed DMARC, quarantined',
  reject: 'Failed DMARC, rejected',
}

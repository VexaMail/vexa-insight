/**
 * Node's error codes that say the name or the record is absent. `EBADNAME` is
 * one of them: a malformed name can hold no record and asking again never
 * helps. Selectors come from received reports, so a sender could otherwise
 * keep a domain's run failing for good.
 */
export const DNS_MISSING_CODES: readonly unknown[] = [
  'ENODATA',
  'ENOTFOUND',
  'EBADNAME',
]

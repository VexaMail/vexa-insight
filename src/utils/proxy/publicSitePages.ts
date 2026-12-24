/** The indexable pages of the public site, by the path a visitor sees. */
export const publicSitePages: ReadonlyMap<string, string> = new Map([
  ['/', '/website'],
  ['/dkim-checker', '/website/dkim-checker'],
  ['/reverse-dns', '/website/reverse-dns'],
])

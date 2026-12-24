/**
 * What comes before the domain in the address: nothing on the public host,
 * `/website` where a private instance previews the site.
 */
export function publicPathPrefix(): string {
  return /^\/website(?:\/|$)/.test(window.location.pathname) ? '/website' : ''
}

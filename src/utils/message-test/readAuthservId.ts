/**
 * The lower-cased authserv-id of an Authentication-Results value (RFC 8601):
 * the host name before the first `;`, without its optional version number.
 */
export function readAuthservId(authResults: string): string {
  const head = authResults.split(';')[0] ?? ''
  return head.trim().split(/\s+/)[0]?.toLowerCase() ?? ''
}

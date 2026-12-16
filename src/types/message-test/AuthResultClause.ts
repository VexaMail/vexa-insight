/**
 * One result clause of an Authentication-Results value (RFC 8601), such as
 * `dkim=pass header.d=example.com header.s=s1`. Method, result and property
 * names are lower-cased; property values keep their case.
 */
export type AuthResultClause = {
  method: string
  result: string
  properties: Record<string, string>
}

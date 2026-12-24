/**
 * Options accepted by safeFetch. Mirrors RequestInit but reserves `signal`
 * for the internal timeout AbortController, and adds:
 *   - `timeoutMs`: overall request budget in milliseconds (default 10_000).
 *   - `allowDispatch`: when false, validates only; never issues the request.
 *   - `keepMethod`: when true, a redirect that would turn the request into a
 *     body-less GET fails with REDIRECT_DROPS_BODY instead of being followed.
 *   - `followRedirects`: when false, a 3xx answer is returned as it is.
 */
export type SafeFetchOptions = Omit<RequestInit, 'signal'> & {
  timeoutMs?: number
  allowDispatch?: boolean
  keepMethod?: boolean
  followRedirects?: boolean
}

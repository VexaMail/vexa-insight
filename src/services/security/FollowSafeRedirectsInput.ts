/**
 * One hop of a safeFetch redirect chain: the URL to dispatch (already
 * validated by checkSafeFetchTarget), the addresses that validation resolved,
 * the RequestInit to send, the shared timeout signal, whether a redirect
 * may change the method, whether one is followed at all, and how many have
 * been followed so far.
 */
export type FollowSafeRedirectsInput = {
  url: string
  addresses: readonly string[]
  init: Omit<RequestInit, 'signal'>
  signal: AbortSignal
  keepMethod: boolean
  followRedirects: boolean
  hop: number
}

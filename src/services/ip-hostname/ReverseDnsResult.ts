/** A reverse DNS lookup normalized to hostname lookup states. */
export type ReverseDnsResult = {
  hostname: string | null
  /** Every PTR name returned, for the forward confirmation. */
  hostnames: string[]
  status: 'success' | 'failed' | 'not_found'
  error: string | null
}

/** One DNS query's outcome: records, a void answer (NODATA/NXDOMAIN), or a failure. */
export type SpfDnsAnswer<T> =
  | { readonly status: 'ok'; readonly records: readonly T[] }
  | { readonly status: 'void' }
  | { readonly status: 'error'; readonly code: string }

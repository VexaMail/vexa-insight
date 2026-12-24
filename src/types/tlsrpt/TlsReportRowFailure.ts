/** Failed sessions of one TLS report policy that share a cause. */
export type TlsReportRowFailure = {
  resultType: string
  receivingMxHostname: string | null
  failedSessionCount: number
}

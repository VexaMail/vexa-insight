import type { TlsReportRowFailure } from './TlsReportRowFailure'

/** One policy of one stored TLS report, with why its sessions failed. */
export type TlsReportRow = {
  reportId: string
  orgName: string
  beginDate: number
  endDate: number
  policyType: string
  successfulSessionCount: number
  failedSessionCount: number
  failures: TlsReportRowFailure[]
}

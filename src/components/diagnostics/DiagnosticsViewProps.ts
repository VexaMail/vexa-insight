import type {
  DiagnosticsAdminGuide,
  DiagnosticsFinding,
  DnsDiagnostics,
  DomainScore,
} from '@/types/diagnostics'
import type { MailServersReport } from '@/types/mail-servers'
import type { ReactNode } from 'react'

export type DiagnosticsViewProps = {
  domains: { id: number; name: string }[]
  /** Database id of the domain, for the SPF lookup planner. */
  domainId: number
  currentDomainName: string
  days: number
  fromDate?: Date | undefined
  toDate?: Date | undefined
  dns: DnsDiagnostics
  /** Hostnames whose lookup failed, so their records are unknown. */
  failedHosts: readonly string[]
  /** A failed lookup could have changed the result, so it was not kept. */
  isIncomplete: boolean
  score: DomainScore
  findings: readonly DiagnosticsFinding[]
  guides: readonly DiagnosticsAdminGuide[]
  /** ISO timestamp of the live DNS run. */
  checkedAt: string
  /** The stored connection test of the domain's mail servers. */
  mailServers: MailServersReport | null
  /** Date-range query string kept across tab links, without `tab`. */
  query: string
  /** The runbook and optional AI analysis, rendered in the Runbook tab. */
  runbook?: ReactNode
}

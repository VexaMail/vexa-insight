import { domainEnforcementPath } from './domainEnforcementPath'
import { domainFailureReportsPath } from './domainFailureReportsPath'
import { domainsListPath } from './domainsListPath'
import { domainSourcesPath } from './domainSourcesPath'
import { domainsSummaryPath } from './domainsSummaryPath'
import { domainTlsReportsPath } from './domainTlsReportsPath'
import { ingestHealthPath } from './ingestHealthPath'
import { reportsExportPath } from './reportsExportPath'
import { sourcesPath } from './sourcesPath'

/**
 * The read-only queries an agent needs to judge a domain estate without
 * driving the dashboard: which domains exist and how they pass, which sources
 * fail and why, what enforcement would stop, and whether ingestion is alive.
 */
export const agentReadPaths = {
  '/api/v1/domains': domainsListPath,
  '/api/v1/domains/summary': domainsSummaryPath,
  '/api/v1/domains/{domainId}/enforcement': domainEnforcementPath,
  '/api/v1/domains/{domainId}/sources': domainSourcesPath,
  '/api/v1/domains/{domainId}/tls-reports': domainTlsReportsPath,
  '/api/v1/domains/{domainId}/failure-reports': domainFailureReportsPath,
  '/api/v1/reports/export': reportsExportPath,
  '/api/v1/sources': sourcesPath,
  '/api/v1/ingest/health': ingestHealthPath,
}

import { domainReportListPath } from './domainReportListPath'

/** Every TLS report about one domain. */
export const domainTlsReportsPath = domainReportListPath(
  'Every TLS report about a domain',
  'One row per SMTP TLS report (RFC 8460) and policy, with the sessions that succeeded and failed and `failures` grouped by result type and receiving MX. Dates are Unix seconds in JSON and ISO timestamps in CSV.',
  {
    reportId: { type: 'string' },
    orgName: { type: 'string' },
    beginDate: { type: 'integer' },
    endDate: { type: 'integer' },
    policyType: { type: 'string' },
    successfulSessionCount: { type: 'integer' },
    failedSessionCount: { type: 'integer' },
    failures: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          resultType: { type: 'string' },
          receivingMxHostname: { type: ['string', 'null'] },
          failedSessionCount: { type: 'integer' },
        },
      },
    },
  },
)

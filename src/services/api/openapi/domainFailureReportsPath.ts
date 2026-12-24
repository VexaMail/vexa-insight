import { domainReportListPath } from './domainReportListPath'

/** Every DMARC failure report about one domain. */
export const domainFailureReportsPath = domainReportListPath(
  'Every DMARC failure report about a domain',
  'One row per message a receiver reported as failing (RUF). Only identifiers are stored, never the subject or the content. `arrivalDate` is in Unix seconds in JSON and an ISO timestamp in CSV.',
  {
    reportedDomain: { type: 'string' },
    arrivalDate: { type: ['integer', 'null'] },
    sourceIp: { type: ['string', 'null'], example: '192.0.2.10' },
    reportingMta: { type: ['string', 'null'] },
    authFailure: { type: ['string', 'null'] },
    headerFromDomain: { type: ['string', 'null'] },
    envelopeFromDomain: { type: ['string', 'null'] },
    dkimDomain: { type: ['string', 'null'] },
    spfResult: { type: ['string', 'null'] },
    dkimResult: { type: ['string', 'null'] },
    dmarcResult: { type: ['string', 'null'] },
  },
)

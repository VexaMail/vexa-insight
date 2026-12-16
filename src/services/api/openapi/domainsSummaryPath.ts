import { dataWrapper } from './dataWrapper'
import { dateRangeParameters } from './dateRangeParameters'
import { errorResponse } from './errorResponse'

/** DMARC pass and fail totals per domain over a date range. */
export const domainsSummaryPath = {
  get: {
    summary: 'DMARC pass and fail per domain',
    description:
      'Message totals, DMARC pass and fail counts and pass rate for every domain, plus overall stats. The range comes from `from`/`to` (ISO dates) or, when neither is set, the last `days` days; with no parameter it covers all stored data.',
    parameters: dateRangeParameters,
    responses: {
      '200': {
        description: 'Per-domain summaries and overall stats',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'object',
              properties: {
                domains: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      domainId: { type: 'integer' },
                      domainName: { type: 'string' },
                      totalMessages: { type: 'integer' },
                      passedCount: { type: 'integer' },
                      failedCount: { type: 'integer' },
                      passRatePercent: { type: 'number' },
                      lastReportDay: { type: ['integer', 'null'] },
                    },
                  },
                },
                overall: {
                  type: 'object',
                  properties: {
                    totalDomains: { type: 'integer' },
                    totalReports: { type: 'integer' },
                    totalEmails: { type: 'integer' },
                    overallPassRate: { type: 'number' },
                  },
                },
              },
            }),
          },
        },
      },
      '401': errorResponse,
    },
  },
}

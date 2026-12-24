import { csvParameter } from './csvParameter'
import { dataWrapper } from './dataWrapper'
import { dateRangeParameters } from './dateRangeParameters'
import { errorResponse } from './errorResponse'

/** Every aggregate report that matches the filters, without paging. */
export const reportsExportPath = {
  get: {
    summary: 'Every aggregate report in a range',
    description:
      'The aggregate reports about visible domains that match the range, `org` (reporting organization) and `domain`, newest first and without paging. Without a range it returns all of them.',
    parameters: [
      ...dateRangeParameters,
      { name: 'org', in: 'query', schema: { type: 'string' } },
      { name: 'domain', in: 'query', schema: { type: 'string' } },
      csvParameter,
    ],
    responses: {
      '200': {
        description: 'Reports, newest first',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'integer' },
                  reportId: { type: 'string' },
                  orgName: { type: 'string' },
                  beginDate: { type: 'integer' },
                  endDate: { type: 'integer' },
                  ingestedAt: { type: 'string', format: 'date-time' },
                  relatedDomains: { type: 'array', items: { type: 'object' } },
                  dmarcOutcome: { type: 'object' },
                },
              },
            }),
          },
          'text/csv': { schema: { type: 'string' } },
        },
      },
      '401': errorResponse,
    },
  },
}

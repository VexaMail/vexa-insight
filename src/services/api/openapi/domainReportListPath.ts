import { csvParameter } from './csvParameter'
import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** A `/domains/{domainId}/…` route that returns a complete list of reports. */
export function domainReportListPath(
  summary: string,
  description: string,
  properties: Record<string, unknown>,
) {
  return {
    get: {
      summary,
      description,
      parameters: [
        {
          name: 'domainId',
          in: 'path',
          required: true,
          schema: { type: 'integer' },
        },
        csvParameter,
      ],
      responses: {
        '200': {
          description: 'Reports, newest first',
          content: {
            'application/json': {
              schema: dataWrapper({
                type: 'array',
                items: { type: 'object', properties },
              }),
            },
            'text/csv': { schema: { type: 'string' } },
          },
        },
        '400': errorResponse,
        '401': errorResponse,
        '404': errorResponse,
      },
    },
  }
}

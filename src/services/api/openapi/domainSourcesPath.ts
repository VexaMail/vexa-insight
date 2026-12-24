import { csvParameter } from './csvParameter'
import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** The addresses that sent mail as one domain. */
export const domainSourcesPath = {
  get: {
    summary: 'Every address that sent mail as a domain',
    description:
      'Each source IP with its message count, hostname, country and the sender the catalog names for it. `days` keeps the reports of the last days; without it every stored report counts. `format=csv` returns the list as a CSV file.',
    parameters: [
      {
        name: 'domainId',
        in: 'path',
        required: true,
        schema: { type: 'integer' },
      },
      { name: 'days', in: 'query', schema: { type: 'integer' } },
      csvParameter,
    ],
    responses: {
      '200': {
        description: 'Sources of the domain',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  sourceIp: { type: 'string', example: '192.0.2.10' },
                  count: { type: 'integer' },
                  hostname: { type: 'string' },
                  countryCode: { type: 'string' },
                  countryName: { type: 'string' },
                  sender: { type: 'object' },
                },
              },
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

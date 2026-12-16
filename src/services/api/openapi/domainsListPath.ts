import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** The monitored domains list, the entry point to every per-domain route. */
export const domainsListPath = {
  get: {
    summary: 'List monitored domains',
    description:
      'Every domain the caller may see, as `id` and `name`. Use the `id` with the per-domain routes.',
    responses: {
      '200': {
        description: 'Domains',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'integer' },
                  name: { type: 'string', example: 'example.com' },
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

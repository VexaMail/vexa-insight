import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** Admin endpoint that reads the kept unreadable mail again. */
export const unreadableMailPaths = {
  '/api/v1/admin/unreadable-mail/retry': {
    post: {
      summary: 'Read the kept mail that held no readable report again',
      responses: {
        '200': {
          description: 'What the new try produced',
          content: {
            'application/json': {
              schema: dataWrapper({
                type: 'object',
                properties: {
                  read: {
                    type: 'integer',
                    description: 'Messages whose reports are now stored.',
                  },
                  unreadable: {
                    type: 'integer',
                    description: 'Messages that still hold no readable report.',
                  },
                  ingested: { type: 'integer' },
                  skipped: { type: 'integer' },
                  errors: { type: 'array', items: { type: 'string' } },
                },
              }),
            },
          },
        },
        '401': errorResponse,
        '403': errorResponse,
      },
    },
  },
}

import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** Ingestion health: scheduler, runs, mailboxes and data freshness. */
export const ingestHealthPath = {
  get: {
    summary: 'Ingestion health',
    description:
      'Whether reports are still arriving: scheduler state (`ok`, `stale`, `idle`), the last runs and their failures in 24 hours, the last success and error of each mailbox, and when the newest report was ingested.',
    responses: {
      '200': {
        description: 'Ingestion health',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'object',
              properties: {
                now: { type: 'string', format: 'date-time' },
                intervalMinutes: { type: 'integer' },
                scheduler: { type: 'string', enum: ['ok', 'stale', 'idle'] },
                nextRunAt: { type: ['string', 'null'], format: 'date-time' },
                isRunning: { type: 'boolean' },
                runs: { type: 'object' },
                mailboxes: { type: 'array', items: { type: 'object' } },
                reports: {
                  type: 'object',
                  properties: {
                    lastIngestedAt: {
                      type: ['string', 'null'],
                      format: 'date-time',
                    },
                    lastPeriodEnd: {
                      type: ['string', 'null'],
                      format: 'date-time',
                    },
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

import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** The p=quarantine/p=reject simulation for one domain. */
export const domainEnforcementPath = {
  get: {
    summary: 'Simulate p=quarantine or p=reject for a domain',
    description:
      'Replays the last 30 days of reports as if the domain enforced its policy: how much mail fails DMARC, split into `legitimate` (would be lost), `forwarded` and `unknown`, the worst failing sources, and a `verdict` of `ready`, `fix-first` or `insufficient-data`.',
    parameters: [
      {
        name: 'domainId',
        in: 'path',
        required: true,
        schema: { type: 'integer' },
      },
    ],
    responses: {
      '200': {
        description: 'Enforcement readiness',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'object',
              properties: {
                days: { type: 'integer' },
                reportDays: { type: 'integer' },
                totalMessages: { type: 'integer' },
                passingMessages: { type: 'integer' },
                failingMessages: { type: 'integer' },
                failingByKind: { type: 'object' },
                failingSourcesByKind: { type: 'object' },
                legitimateFailureRate: { type: 'number' },
                verdict: {
                  type: 'string',
                  enum: ['insufficient-data', 'fix-first', 'ready'],
                },
                topFailingSources: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      sourceIp: { type: 'string' },
                      hostname: { type: ['string', 'null'] },
                      sender: { type: ['object', 'null'] },
                      kind: {
                        type: 'string',
                        enum: ['legitimate', 'forwarded', 'unknown'],
                      },
                      failingMessages: { type: 'integer' },
                      passRate: { type: 'number' },
                    },
                  },
                },
              },
            }),
          },
        },
      },
      '400': errorResponse,
      '401': errorResponse,
      '404': errorResponse,
    },
  },
}

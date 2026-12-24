import { csvParameter } from './csvParameter'
import { dataWrapper } from './dataWrapper'
import { dateRangeParameters } from './dateRangeParameters'
import { errorResponse } from './errorResponse'

/** Every sending source with its alignment counts and failure cause. */
export const sourcesPath = {
  get: {
    summary: 'Every sending source with its DMARC alignment',
    description:
      'Each source IP that sent mail for a visible domain in the range, with aligned and unaligned SPF and DKIM counts, the sender the catalog names for it, and `cause`: `dmarc-pass`, `forwarding`, `spf-unaligned`, `failing` or `unknown`; `cause` keeps one of them. Filter by `ip` client-side to read your own server. The range is `from`/`to` (ISO dates) or the last `days` days, 30 by default. `format=csv` returns the list as a CSV file.',
    parameters: [
      ...dateRangeParameters,
      { name: 'cause', in: 'query', schema: { type: 'string' } },
      csvParameter,
    ],
    responses: {
      '200': {
        description: 'Sources',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  ip: { type: 'string', example: '192.0.2.10' },
                  hostname: { type: ['string', 'null'] },
                  countryCode: { type: ['string', 'null'] },
                  totalMessages: { type: 'integer' },
                  dmarcPassCount: { type: 'integer' },
                  spfPassCount: { type: 'integer' },
                  dkimPassCount: { type: 'integer' },
                  spfUnalignedPassCount: { type: 'integer' },
                  dkimUnalignedPassCount: { type: 'integer' },
                  dmarcPassRate: { type: 'number' },
                  sender: { type: ['object', 'null'] },
                  cause: {
                    type: 'string',
                    enum: [
                      'dmarc-pass',
                      'forwarding',
                      'spf-unaligned',
                      'failing',
                      'unknown',
                    ],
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

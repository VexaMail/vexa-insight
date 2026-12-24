import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'
import { webhookDeliverySchema } from './webhookDeliverySchema'

/** The stored delivery history of a webhook endpoint. */
export const webhookDeliveryPaths = {
  '/api/v1/admin/webhooks/{id}/deliveries': {
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        schema: { type: 'integer' },
      },
    ],
    get: {
      summary: 'List the latest deliveries of the endpoint, newest first',
      responses: {
        '200': {
          description: 'OK',
          content: {
            'application/json': {
              schema: dataWrapper({
                type: 'array',
                items: webhookDeliverySchema,
              }),
            },
          },
        },
        '400': errorResponse,
        '401': errorResponse,
        '404': errorResponse,
      },
    },
  },
}

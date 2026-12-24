import { dataWrapper } from './dataWrapper'
import { errorResponse } from './errorResponse'

/** Stores one report file sent by a script instead of a mailbox. */
export const reportUploadPath = {
  post: {
    summary: 'Upload a DMARC aggregate or TLS report',
    description:
      'Takes one report file (`.xml`, `.gz`, `.gzip`, `.zip` or `.json`) of up to 10 MB and needs `reports:write`. A report already stored answers 409. An account limited to some domains gets 403 for a report about any other. Each caller can send 20 files a minute.',
    requestBody: {
      required: true,
      content: {
        'multipart/form-data': {
          schema: {
            type: 'object',
            required: ['file'],
            properties: { file: { type: 'string', format: 'binary' } },
          },
        },
      },
    },
    responses: {
      '201': {
        description: 'Stored',
        content: {
          'application/json': {
            schema: dataWrapper({
              type: 'object',
              properties: {
                reportId: { type: 'integer' },
                kind: { type: 'string', enum: ['tlsrpt'] },
                domain: { type: 'string', example: 'example.com' },
                processedRecords: { type: 'integer' },
              },
            }),
          },
        },
      },
      '400': errorResponse,
      '401': errorResponse,
      '403': errorResponse,
      '409': errorResponse,
      '429': errorResponse,
    },
  },
}

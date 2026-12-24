import { getDmarcCandidatePartIds } from '@/utils/imap'
import { describe, expect, it } from 'vitest'

const REPORT = 'example.net!example.com!1700000000!1700086400'

const candidates = (type: string, name?: string) =>
  getDmarcCandidatePartIds({
    type: 'multipart/mixed',
    partId: null,
    childNodes: [
      { type: 'text/plain', partId: '1', size: 100 },
      {
        type,
        partId: '2',
        size: 1000,
        ...(name !== undefined && {
          dispositionParameters: { filename: name },
        }),
      },
    ],
  })

describe('getDmarcCandidatePartIds', () => {
  it.each([
    ['application/zip', `${REPORT}.zip`],
    ['application/x-zip-compressed', `${REPORT}.zip`],
    ['application/x-zip', `${REPORT}.ZIP`],
    ['application/x-gzip-compressed', `${REPORT}.xml.gz`],
    ['text/plain', `${REPORT}.xml`],
    ['application/x-zip-compressed', undefined],
    ['application/x-gzip-compressed', undefined],
    ['application/octet-stream', 'dmarc-report'],
  ])('downloads a %s part named %s', (type, name) => {
    expect(candidates(type, name)).toEqual(['2'])
  })

  it.each([
    ['application/pdf', 'dmarc-report.pdf'],
    ['text/html', 'report.xml'],
    ['text/plain', undefined],
    ['application/octet-stream', 'logo.png'],
  ])('leaves out a %s part named %s', (type, name) => {
    expect(candidates(type, name)).toEqual([])
  })
})

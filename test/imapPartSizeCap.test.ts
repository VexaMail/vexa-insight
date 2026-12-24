import type {
  CollectedMessage,
  ProcessUnprocessedUidsInput,
} from '@/types/imap'
import { findArfPartIds } from '@/utils/forensic'
import {
  getDmarcCandidatePartIds,
  MAX_ENCODED_PART_SIZE,
  MAX_PARTS_PER_MESSAGE,
} from '@/utils/imap'
import { describe, expect, it, vi } from 'vitest'

const processOneMessageUid =
  vi.fn<(input: { uid: number }) => Promise<CollectedMessage | null>>()

vi.mock('../src/services/imap/processOneMessageUid', () => ({
  processOneMessageUid,
}))

const zipPart = (partId: string, size?: number) => ({
  type: 'application/zip',
  partId,
  parameters: { name: 'example.com!example.org!1!2.zip' },
  ...(size === undefined ? {} : { size }),
})

const candidates = (...childNodes: ReturnType<typeof zipPart>[]) =>
  getDmarcCandidatePartIds({
    type: 'multipart/mixed',
    partId: null,
    childNodes,
  })

describe('mail parts over the size cap are never downloaded', () => {
  it('skips an oversized report attachment and keeps its siblings', () => {
    expect(
      candidates(
        zipPart('1', MAX_ENCODED_PART_SIZE + 1),
        zipPart('2', MAX_ENCODED_PART_SIZE),
      ),
    ).toEqual(['2'])
    expect(candidates(zipPart('1'))).toEqual(['1'])
  })

  it('shares one size budget between the attachments of a message', () => {
    const half = Math.ceil(MAX_ENCODED_PART_SIZE / 2)
    expect(
      candidates(
        zipPart('1', half),
        zipPart('2', half + 1),
        zipPart('3', 100),
        zipPart('4'),
      ),
    ).toEqual(['1', '3'])
  })

  it('stops at the part limit of a message', () => {
    const parts = Array.from({ length: MAX_PARTS_PER_MESSAGE + 5 }, (_, i) =>
      zipPart(String(i + 1), 10),
    )
    expect(candidates(...parts)).toHaveLength(MAX_PARTS_PER_MESSAGE)
  })

  it('skips oversized failure report parts', () => {
    const arf = (feedbackSize: number, headersSize: number) => ({
      type: 'multipart/report',
      partId: null,
      childNodes: [
        { type: 'message/feedback-report', partId: '2', size: feedbackSize },
        { type: 'message/rfc822', partId: '3', size: headersSize },
      ],
    })
    expect(findArfPartIds(arf(300, MAX_ENCODED_PART_SIZE + 1))).toEqual({
      feedbackPartId: '2',
      headersPartId: null,
    })
    expect(findArfPartIds(arf(MAX_ENCODED_PART_SIZE + 1, 300))).toBeNull()
  })
})

describe('processUnprocessedUids', () => {
  it('holds one message at a time', async () => {
    processOneMessageUid.mockImplementation(async ({ uid }) =>
      Promise.resolve({ uid } as unknown as CollectedMessage),
    )
    const { processUnprocessedUids } =
      await import('../src/services/imap/processUnprocessedUids')
    const messages = processUnprocessedUids({
      uids: [1, 2, 3],
      uidToMidMap: new Map(),
      options: {},
    } as unknown as ProcessUnprocessedUidsInput)

    await messages.next()
    expect(processOneMessageUid).toHaveBeenCalledTimes(1)
    await messages.next()
    expect(processOneMessageUid).toHaveBeenCalledTimes(2)
  })
})

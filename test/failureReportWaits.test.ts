import type { CollectedMessage } from '@/types/imap'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const finalize = vi.hoisted(() => vi.fn())
const attachment = vi.hoisted(() => vi.fn())
vi.mock('../src/services/imap/finalizeProcessedMessage', () => ({
  finalizeProcessedMessage: finalize,
}))
vi.mock('@/services/reports', () => ({ ingestOneAttachment: attachment }))

const { ingestCollectedMessage } =
  await import('../src/services/imap/ingestCollectedMessage')

const message = (messageId: string) =>
  ({
    attachments: [{ filename: 'report.eml' }],
    finalize: { account: { id: 1 }, messageId, options: {}, uidStr: '1' },
    source: {},
    unread: { missingPartIds: [], skippedPartIds: [], unreadable: {} },
  }) as unknown as CollectedMessage

beforeEach(() => {
  vi.useFakeTimers()
  finalize.mockReset()
  attachment.mockReset()
  attachment.mockResolvedValue({ ingested: false, hasUnknownDomain: true })
})
afterEach(() => {
  vi.useRealTimers()
})

it('keeps a failure report until the domain is known', async () => {
  expect((await ingestCollectedMessage(message('<a>'))).errors).toEqual([])
  expect(finalize).not.toHaveBeenCalled()
  attachment.mockResolvedValue({ ingested: true })
  await ingestCollectedMessage(message('<a>'))
  expect(finalize).toHaveBeenCalledTimes(1)
})

it('stops waiting for a domain nobody monitors after two days', async () => {
  await ingestCollectedMessage(message('<b>'))
  vi.advanceTimersByTime(49 * 60 * 60 * 1000)
  await ingestCollectedMessage(message('<b>'))
  expect(finalize).toHaveBeenCalledTimes(1)
})

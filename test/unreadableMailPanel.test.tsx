// @vitest-environment jsdom
import { UnreadableMailPanel } from '@/components/ingest'
import type { UnreadableMail } from '@/types/ingest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const refresh = vi.hoisted(() => vi.fn())
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
  usePathname: () => '/ingest',
  useSearchParams: () => new URLSearchParams(),
}))

const mail = (over: Partial<UnreadableMail>): UnreadableMail => ({
  id: 1,
  subject: 'Report Domain: example.com',
  emailDate: '2026-01-15T12:00:00.000Z',
  seenAt: '2026-01-16T03:00:00.000Z',
  accountLabel: 'Reports',
  isKept: true,
  ...over,
})
const TRY_AGAIN = 'Try again'

describe('UnreadableMailPanel', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    refresh.mockReset()
  })

  it('offers no retry when nothing is stored', () => {
    render(
      <UnreadableMailPanel mails={[mail({ subject: null, isKept: false })]} />,
    )
    expect(screen.getByText('(no subject)')).toBeTruthy()
    expect(screen.getByText('Only in the mailbox')).toBeTruthy()
    expect(screen.queryByRole('button', { name: TRY_AGAIN })).toBeNull()
  })

  it('says what a retry produced and reloads the list', async () => {
    const data = { read: 1, unreadable: 2, errors: [] }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.resolve(Response.json({ data }))),
    )
    render(<UnreadableMailPanel mails={[mail({})]} />)
    fireEvent.click(screen.getByRole('button', { name: TRY_AGAIN }))
    expect(await screen.findByText('1 read, 2 still unreadable')).toBeTruthy()
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('says so when the retry fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.resolve(new Response('', { status: 500 }))),
    )
    render(<UnreadableMailPanel mails={[mail({})]} />)
    fireEvent.click(screen.getByRole('button', { name: TRY_AGAIN }))
    expect(
      await screen.findByText('The mail could not be tried again'),
    ).toBeTruthy()
    expect(refresh).not.toHaveBeenCalled()
  })
})

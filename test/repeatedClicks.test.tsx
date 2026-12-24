// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { IssueSnoozeMenu } from '../src/components/issues/IssueSnoozeMenu'
import { useSelfUpdate } from '../src/hooks/settings/useSelfUpdate'
import { useWebhooksSection } from '../src/hooks/settings/useWebhooksSection'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('takes no second snooze while the first is being saved', () => {
  const act = vi.fn()
  render(
    <IssueSnoozeMenu
      issueTitle="Issue"
      action={{
        pending: 'snooze',
        error: '',
        isSnoozeMenuOpen: true,
        setSnoozeMenuOpen: vi.fn(),
        act,
      }}
    />,
  )
  for (const item of screen.getAllByRole('menuitem')) fireEvent.click(item)
  expect(act).not.toHaveBeenCalled()
})

it('marks a webhook busy while its test is on the way', async () => {
  const answer = Promise.withResolvers<Response>()
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) =>
    init?.method === 'POST'
      ? answer.promise
      : Promise.resolve(Response.json({ data: [] })),
  )
  const { result } = renderHook(() => useWebhooksSection())
  act(() => {
    void result.current.sendTest(7)
  })
  expect(result.current.actions.busyId).toBe(7)
  answer.resolve(Response.json({ data: {} }))
  await waitFor(() => {
    expect(result.current.actions.busyId).toBeNull()
  })
})

it('drops a failed poll once the dashboard answers again', async () => {
  vi.useFakeTimers()
  let isDown = false
  vi.stubGlobal('fetch', async () =>
    Promise.resolve(
      isDown
        ? Response.json({}, { status: 502 })
        : Response.json({ data: { log: { running: true, lines: [] } } }),
    ),
  )
  const poll = async () =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(10_000)
    })
  const { result } = renderHook(() => useSelfUpdate('key'))
  await poll()
  isDown = true
  await poll()
  expect(result.current.error).toBeTruthy()
  isDown = false
  await poll()
  expect(result.current.error).toBeNull()
})

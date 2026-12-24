// @vitest-environment jsdom
import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DiagnosticsOverviewProgressLine } from '../src/components/diagnostics/overview/DiagnosticsOverviewProgressLine'
import { OverviewScore } from '../src/components/diagnostics/overview/OverviewScore'
import { UnresolvedDomainNotice } from '../src/components/diagnostics/UnresolvedDomainNotice'
import { useDiagnosticsOverviewRows } from '../src/hooks/diagnostics/useDiagnosticsOverviewRows'
import { useProcessedEmailsTable } from '../src/hooks/ingest/useProcessedEmailsTable'
import { useIssueHistory } from '../src/hooks/issues/useIssueHistory'
import { makeOverviewRow } from './setup/makeOverviewRow'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('shows the message opened last when an earlier one answers late', async () => {
  const answers = new Map<string, (response: Response) => void>()
  vi.stubGlobal('fetch', async (url: string) => {
    return new Promise<Response>((resolve) => {
      answers.set(url.split('=')[1] ?? '', resolve)
    })
  })
  const email = (messageId: string) => ({
    id: 1,
    messageId,
    processedAt: '2026-01-01T00:00:00Z',
    accountLabel: null,
    jobRunId: null,
  })
  const { result } = renderHook(() => useProcessedEmailsTable([]))
  act(() => {
    result.current.handleViewEmail(email('first'))
  })
  act(() => {
    result.current.handleViewEmail(email('second'))
  })
  await act(async () => {
    answers.get('second')?.(Response.json({ data: { rawXml: 'second' } }))
    await new Promise((resolve) => setTimeout(resolve))
    answers.get('first')?.(Response.json({ data: { rawXml: 'first' } }))
    await new Promise((resolve) => setTimeout(resolve))
  })
  expect(result.current.fileContent).toBe('second')
})

it('reads the history of an issue again each time it is opened', async () => {
  const request = vi.fn(async () =>
    Promise.resolve(Response.json({ data: [] })),
  )
  vi.stubGlobal('fetch', request)
  const { result } = renderHook(() => useIssueHistory('key'))
  for (const opened of [1, 2]) {
    act(() => {
      result.current.toggle()
    })
    await waitFor(() => {
      expect(result.current.status).toBe('ready')
    })
    expect(request).toHaveBeenCalledTimes(opened)
    act(() => {
      result.current.toggle()
    })
  }
})

describe('the diagnostics index', () => {
  it('stops saying a domain is being checked once its turn is over', async () => {
    const row = makeOverviewRow(1, null)
    vi.stubGlobal('fetch', async () =>
      Promise.resolve(Response.json({ data: { rows: [row] } })),
    )
    const initial = [row]
    const { result } = renderHook(() => useDiagnosticsOverviewRows(initial))
    expect(result.current.rows[0]?.isChecking).toBe(true)
    await waitFor(() => {
      expect(result.current.progress.done).toBe(1)
    })
    const [checked] = result.current.rows
    if (!checked) throw new Error('no row')
    render(
      <>
        <OverviewScore row={checked} />
        <DiagnosticsOverviewProgressLine progress={result.current.progress} />
      </>,
    )
    expect(screen.getByText('Not checked')).toBeTruthy()
    expect(screen.getByText(/1 domain got no complete answer/)).toBeTruthy()
  })
})

it.each([
  [true, 1],
  [false, 0],
])('says a run was not saved only when incomplete (%s)', (isIncomplete, n) => {
  render(
    <UnresolvedDomainNotice
      domain="example.com"
      failedHosts={['old._domainkey.example.com']}
      isIncomplete={isIncomplete}
    />,
  )
  expect(screen.queryAllByText(/this run was not saved/)).toHaveLength(n)
})

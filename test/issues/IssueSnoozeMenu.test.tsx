// @vitest-environment jsdom
import { IssueRowActions } from '@/components/issues'
import type { QueuedIssue } from '@/types/dashboard'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { postIssueEvent, refresh } = vi.hoisted(() => ({
  postIssueEvent: vi.fn(),
  refresh: vi.fn(),
}))
vi.mock('@/utils/dashboard', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  postIssueEvent,
}))
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ refresh }),
}))

const NAME = 'Snooze: SPF fails'
const issue = {
  id: 'issue-1',
  issue: 'SPF fails',
  state: 'active',
} as QueuedIssue

function focusedLabel(): string | null | undefined {
  return (
    document.activeElement?.getAttribute('aria-label') ??
    document.activeElement?.textContent
  )
}

describe('IssueSnoozeMenu', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    render(<IssueRowActions issue={issue} />)
    fireEvent.click(screen.getByRole('button', { name: NAME }))
  })

  it('moves through the choices with the arrow keys and closes on Escape', async () => {
    const menu = screen.getByRole('menu', { name: NAME })
    expect(focusedLabel()).toBe('1 day')
    fireEvent.keyDown(menu, { key: 'ArrowDown' })
    expect(focusedLabel()).toBe('7 days')
    fireEvent.keyDown(menu, { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeNull()
    await waitFor(() => {
      expect(focusedLabel()).toBe(NAME)
    })
  })

  it('stays open until the snooze is saved, then returns the focus', async () => {
    let finish: (result: { ok: true }) => void = () => undefined
    postIssueEvent.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve
      }),
    )
    fireEvent.click(screen.getByRole('menuitem', { name: '7 days' }))
    expect(postIssueEvent).toHaveBeenCalledWith('issue-1', 'snooze', 168)
    expect(screen.getByRole('menu')).toBeTruthy()
    finish({ ok: true })
    await waitFor(() => {
      expect(screen.queryByRole('menu')).toBeNull()
    })
    await waitFor(() => {
      expect(focusedLabel()).toBe(NAME)
    })
    expect(refresh).toHaveBeenCalledOnce()
  })
})

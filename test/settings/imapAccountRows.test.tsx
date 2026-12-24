// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderSettingsForm } from '../setup/renderSettingsForm'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))

describe('a mailbox that is not saved yet', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it.each(['IMAP Server', 'Username'])(
    'keeps the same %s input while it is typed in',
    async (label) => {
      await renderSettingsForm({}, { imapAccounts: [] })
      fireEvent.click(screen.getByRole('button', { name: /^Add .*account$/ }))
      const input = screen.getByLabelText(label)
      fireEvent.change(input, { target: { value: 'i' } })
      expect(screen.getByLabelText(label)).toBe(input)
    },
  )

  it('keeps two blank rows apart', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => null)
    await renderSettingsForm()
    const add = screen.getByRole('button', { name: /^Add .*account$/ })
    fireEvent.click(add)
    fireEvent.click(add)
    expect(screen.getAllByLabelText('IMAP Server')).toHaveLength(2)
    const duplicateKeys = errors.mock.calls.filter(([message]) =>
      String(message).includes('same key'),
    )
    expect(duplicateKeys).toEqual([])
    errors.mockRestore()
  })
})

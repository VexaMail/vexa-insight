// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderSettingsForm } from '../setup/renderSettingsForm'
import { SAVED_MAILBOX } from '../setup/savedMailbox'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const type = (label: string, value: string) => {
  const input = screen.getByLabelText<HTMLInputElement>(label)
  fireEvent.change(input, { target: { value } })
  return input
}
const openMailbox = () => {
  fireEvent.click(screen.getByRole('button', { name: /Reports/ }))
}
const testButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: 'Test Connection' })

describe('fields with their own action', () => {
  it('store the license key on Enter instead of saving the form', async () => {
    const { bodiesOf } = await renderSettingsForm()
    const input = type('MaxMind License Key', 'made-up-key')

    // `fireEvent` answers false when the default action was prevented.
    expect(fireEvent.keyDown(input, { key: 'Enter' })).toBe(false)
    await waitFor(() => {
      expect(bodiesOf('POST /api/v1/admin/geoip/settings')).toHaveLength(1)
    })
    expect(bodiesOf('PUT /api/v1/admin/settings')).toHaveLength(0)
  })

  it('do not offer a download with a key that is not stored', async () => {
    await renderSettingsForm()
    type('MaxMind License Key', 'made-up-key')
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: 'Update Database',
      }).disabled,
    ).toBe(true)
  })
})

describe('the connection test of a mailbox', () => {
  it('shows its answer while other settings are unsaved', async () => {
    await renderSettingsForm({
      'POST /api/v1/imap/test': () =>
        Response.json({ data: { message: 'Connected to INBOX.' } }),
    })
    type('Days back', '9')
    openMailbox()
    fireEvent.click(testButton())
    expect(await screen.findByText('Connected to INBOX.')).toBeTruthy()
  })

  it('is off while the mailbox holds edits it would not test', async () => {
    await renderSettingsForm()
    openMailbox()
    expect(testButton().disabled).toBe(false)
    type('Username', 'other@example.com')
    expect(testButton().disabled).toBe(true)
    expect(screen.getByText('Save to test this account.')).toBeTruthy()
  })
})

describe('saving the settings form', () => {
  it('accepts no edits until the answer replaces the form', async () => {
    let answer: (response: Response) => void = vi.fn()
    const { initialData } = await renderSettingsForm({
      'PUT /api/v1/admin/settings': async () =>
        new Promise((resolve) => {
          answer = resolve
        }),
    })
    const days = type('Days back', '9')
    fireEvent.submit(screen.getByRole('form', { name: 'Instance settings' }))
    expect(days.matches(':disabled')).toBe(true)

    answer(Response.json({ data: { ...initialData, ingestionDaysBack: 9 } }))
    expect(await screen.findByText('Settings saved.')).toBeTruthy()
    expect(days.matches(':disabled')).toBe(false)
  })
})

describe('number fields', () => {
  it('accept zero where it is allowed', async () => {
    await renderSettingsForm({}, { ipHostnameLookupEnabled: true })
    expect(type('Max Retries', '0').value).toBe('0')
  })

  it('stay empty while a new number is typed', async () => {
    await renderSettingsForm()
    openMailbox()
    const port = type('Port', '')
    expect(port.value).toBe('')
    fireEvent.blur(port)
    expect(port.value).toBe('993')
  })
})

it('shows the saved destination folder before the folders load', async () => {
  const mailbox = {
    ...SAVED_MAILBOX,
    postProcessAction: 'move_to_folder' as const,
    postProcessFolder: 'Processed',
  }
  await renderSettingsForm({}, { imapAccounts: [mailbox] })
  openMailbox()
  expect(
    screen.getByLabelText<HTMLSelectElement>('Destination folder').value,
  ).toBe('Processed')
})

it('does not call a section empty when its state failed to load', async () => {
  await renderSettingsForm()
  for (const label of ['No key', 'Not connected', 'No alert rule yet']) {
    expect(screen.queryByText(label)).toBeNull()
  }
  expect(screen.getAllByText('Could not load').length).toBeGreaterThan(1)
})

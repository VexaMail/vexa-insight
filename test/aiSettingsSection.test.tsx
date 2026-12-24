// @vitest-environment jsdom
import { AiSettingsSection } from '@/components/settings'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const SETTINGS_PATH = 'ai-settings'
const STORED = {
  providerId: 'openai',
  apiKeyMasked: '••••••••',
  model: 'model-a',
  isConfigured: true,
}

/** Renders the section over a stub API and returns the requests it made. */
async function open() {
  const fetchMock = vi.fn(async (path: string, init?: RequestInit) =>
    Promise.resolve(
      Response.json({ data: path.endsWith('ai-models') ? [] : STORED }, init),
    ),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(<AiSettingsSection apiKey="admin-key" />)
  await screen.findByText('Configured')
  return (path: string, method: string) =>
    fetchMock.mock.calls
      .filter(([url, init]) => url.endsWith(path) && init?.method === method)
      .map(([, init]) =>
        typeof init?.body === 'string'
          ? (JSON.parse(init.body) as unknown)
          : null,
      )
}

const choose = (value: string) => {
  fireEvent.change(screen.getByLabelText('Provider'), { target: { value } })
}
const typeKey = (value: string) => {
  fireEvent.change(screen.getByLabelText('API Key'), { target: { value } })
}
const saveButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: /save ai/i })

describe('AiSettingsSection', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('starts empty for a provider other than the saved one', async () => {
    const sent = await open()
    typeKey('typed-key')
    choose('openrouter')

    expect(screen.queryByText('Not configured')).not.toBeNull()
    expect(screen.getByLabelText<HTMLInputElement>('API Key').value).toBe('')
    expect(screen.queryByText(/keep the existing key/)).toBeNull()
    expect(saveButton().disabled).toBe(true)

    typeKey('other-key')
    fireEvent.click(saveButton())
    await waitFor(() => {
      expect(sent(SETTINGS_PATH, 'PUT')).toEqual([
        { providerId: 'openrouter', apiKey: 'other-key', model: null },
      ])
    })
    expect(sent('ai-models', 'POST')).not.toContainEqual({
      providerId: 'openrouter',
      apiKey: 'typed-key',
    })
  })

  it('brings the saved model back with the saved provider', async () => {
    const sent = await open()
    choose('openrouter')
    choose('openai')

    expect(screen.queryByText('Configured')).not.toBeNull()
    fireEvent.click(saveButton())
    await waitFor(() => {
      expect(sent(SETTINGS_PATH, 'PUT')).toEqual([
        { providerId: 'openai', model: 'model-a' },
      ])
    })
  })

  it('asks before it clears the saved configuration', async () => {
    const sent = await open()
    const clear = () => {
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    }

    clear()
    expect(screen.getByRole('dialog').textContent).toContain('OpenAI')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(sent(SETTINGS_PATH, 'PUT')).toEqual([])

    clear()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await waitFor(() => {
      expect(sent(SETTINGS_PATH, 'PUT')).toEqual([{ providerId: null }])
    })
  })
})

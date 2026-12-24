// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAiSettingsStatus } from '../src/hooks/settings/useAiSettingsStatus'
import { renderSettingsForm } from './setup/renderSettingsForm'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const REFUSED = 'Key refused.'
const AI_ROUTE = '/api/v1/admin/ai-settings'
const STORED_AI = {
  providerId: 'openai',
  model: 'gpt-4o',
  apiKeyMasked: '…abcd',
  isConfigured: true,
}
describe('the AI provider section', () => {
  it('says its state could not be loaded, not that nothing is set', async () => {
    await renderSettingsForm()
    await waitFor(() => {
      expect(screen.queryByText('Not configured')).toBeNull()
    })
  })

  it('saves on Enter in the key field and announces a refusal', async () => {
    const { bodiesOf } = await renderSettingsForm({
      [`GET ${AI_ROUTE}`]: () => Response.json({ data: STORED_AI }),
      [`PUT ${AI_ROUTE}`]: () =>
        Response.json({ error: { message: REFUSED } }, { status: 400 }),
    })
    const input = await screen.findByLabelText('API Key')
    fireEvent.change(input, { target: { value: 'made-up-key' } })
    expect(fireEvent.keyDown(input, { key: 'Enter' })).toBe(false)

    await waitFor(() => {
      const alerts = screen.getAllByRole('alert')
      expect(alerts.map((alert) => alert.textContent)).toContain(REFUSED)
    })
    expect(bodiesOf(`PUT ${AI_ROUTE}`)).toHaveLength(1)
    expect(bodiesOf('PUT /api/v1/admin/settings')).toHaveLength(0)
  })

  it('keeps an error that follows a success on screen', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useAiSettingsStatus())
    act(() => {
      result.current.reportSuccess('Saved.')
    })
    act(() => {
      result.current.setMessage(REFUSED)
      result.current.setSaveStatus('error')
      vi.advanceTimersByTime(60_000)
    })
    expect(result.current).toMatchObject({
      message: REFUSED,
      saveStatus: 'error',
    })
  })
})

it('says when the API key could not be copied', async () => {
  await renderSettingsForm()
  Object.defineProperty(document, 'execCommand', {
    value: () => false,
    configurable: true,
  })
  fireEvent.click(screen.getByRole('button', { name: /copy api key/i }))
  expect(await screen.findByText(/Could not copy the API key/)).toBeTruthy()
})

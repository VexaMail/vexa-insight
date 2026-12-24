import { SettingsConfigForm } from '@/components/settings'
import type { SettingsForAdmin } from '@/types/settings'
import { getSettingsFormState } from '@/utils/settings'
import { act, render } from '@testing-library/react'
import { vi } from 'vitest'
import { SAVED_MAILBOX } from './savedMailbox'

type Answer = (body: unknown) => Response | Promise<Response>

/**
 * Renders the whole settings form over one saved mailbox. `answers` maps
 * "METHOD path" to a response; every other request answers 500.
 */
export async function renderSettingsForm(
  answers: Record<string, Answer> = {},
  overrides: Partial<SettingsForAdmin> = {},
) {
  const requests: { route: string; body: unknown }[] = []
  vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
    const route = `${init?.method ?? 'GET'} ${path}`
    const body: unknown =
      typeof init?.body === 'string' ? JSON.parse(init.body) : null
    requests.push({ route, body })
    const answer = answers[route]
    return answer
      ? answer(body)
      : Response.json({ error: { message: 'Not stubbed' } }, { status: 500 })
  })
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn()
      disconnect = vi.fn()
    },
  )
  const initialData = {
    ...getSettingsFormState(null),
    ingestionDaysBack: 7,
    imapAccounts: [SAVED_MAILBOX],
    apiToken: 'test-token',
    ...overrides,
  }
  // Every section loads its own state on mount: wait for those answers.
  await act(async () => {
    render(<SettingsConfigForm initialData={initialData} />)
    await Promise.resolve()
  })
  return {
    initialData,
    bodiesOf: (route: string) =>
      requests.filter((r) => r.route === route).map((r) => r.body),
  }
}

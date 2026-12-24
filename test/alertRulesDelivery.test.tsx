// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SettingsNotificationSections } from '../src/components/settings/SettingsNotificationSections'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const RULE = {
  id: 1,
  name: 'New sources',
  kind: 'new_source',
  enabled: true,
  domainName: null,
  threshold: 0,
  windowDays: 7,
  minMessages: 1,
  lastFiredAt: null,
}

it.each([
  ['did not load', 500, 0],
  ['is really empty', 200, 1],
])(
  'judges the delivery of alerts when the webhook list %s',
  async (_name, status, warnings) => {
    vi.stubGlobal('fetch', async (path: string) =>
      Promise.resolve(
        path.includes('webhook')
          ? Response.json({ data: [], error: { message: 'x' } }, { status })
          : Response.json({ data: [RULE] }),
      ),
    )
    render(<SettingsNotificationSections reportDays={0} />)
    await screen.findAllByText(/New sources/)
    expect(screen.queryAllByText(/No enabled webhook subscribes/)).toHaveLength(
      warnings,
    )
  },
)

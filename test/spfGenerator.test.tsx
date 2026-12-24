// @vitest-environment jsdom
import { spfPrefillFromRecord } from '@/utils/diagnostics'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SpfGenerator } from '../src/components/diagnostics/generator/SpfGenerator'

const show = (record: string) =>
  render(
    <SpfGenerator
      domain="example.com"
      domainId={1}
      prefill={spfPrefillFromRecord(record)}
    />,
  )

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('drops the lookup count when the record changes', async () => {
  const tree = {
    domain: 'example.com',
    record: 'v=spf1 mx ~all',
    mechanisms: ['mx'],
    children: [],
    lookupCount: 1,
    missingRecord: false,
    cycleDetected: false,
    exceedsLookupLimit: false,
    ignoredRedirect: null,
    macroMechanisms: [],
  }
  const data = {
    limit: 10,
    publishedLookups: 1,
    plannedLookups: 1,
    withinLimit: true,
    tree,
  }
  vi.stubGlobal('fetch', async () => Promise.resolve(Response.json({ data })))
  show('v=spf1 mx ~all')
  fireEvent.click(screen.getByRole('button', { name: 'Count lookups' }))
  await screen.findByText('Within the limit')

  fireEvent.change(screen.getByLabelText('Includes'), {
    target: { value: 'a.example.net' },
  })

  expect(screen.queryByText('Within the limit')).toBeNull()
})

it('advises against adding a redirect back to a record with all', () => {
  show('v=spf1 redirect=_spf.example.com')
  expect(screen.getByText(/Do not add redirect= back/)).toBeTruthy()
  expect(screen.queryByText(/Add them back/)).toBeNull()
})

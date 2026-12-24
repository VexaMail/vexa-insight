// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MtaStsGenerator } from '../src/components/diagnostics/generator/MtaStsGenerator'
import { RecordGeneratorTab } from '../src/components/diagnostics/generator/RecordGeneratorTab'
import { TlsRptGenerator } from '../src/components/diagnostics/generator/TlsRptGenerator'
import { makeHealthyDnsDiagnostics } from './setup/makeHealthyDnsDiagnostics'

afterEach(cleanup)

describe('record generator forms', () => {
  it('offers no TLS-RPT record until there is a report address', () => {
    render(
      <TlsRptGenerator domain="example.com" initial={{ destinations: '' }} />,
    )
    expect(screen.queryByRole('button', { name: /copy/i })).toBeNull()
    fireEvent.change(screen.getByLabelText(/Report addresses/), {
      target: { value: 'tls@example.com' },
    })
    expect(
      screen.getByText('v=TLSRPTv1; rua=mailto:tls@example.com'),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: /copy/i })).toBeTruthy()
  })

  it('offers no MTA-STS policy without MX hosts unless the mode is none', () => {
    const initial = { mode: 'testing', mx: '', maxAge: '86400', id: '1' }
    render(<MtaStsGenerator domain="example.com" initial={initial} />)
    expect(screen.getByText(/at least one MX host/)).toBeTruthy()
    cleanup()
    render(
      <MtaStsGenerator
        domain="example.com"
        initial={{ ...initial, mode: 'none' }}
      />,
    )
    expect(screen.queryByText(/at least one MX host/)).toBeNull()
  })

  it('start again when a new run finds another record', () => {
    const dns = makeHealthyDnsDiagnostics()
    const tab = (p: string, checkedAt: string) => (
      <RecordGeneratorTab
        dns={{
          ...dns,
          dmarcTags: [{ tag: `p=${p}`, value: p, description: '' }],
        }}
        checkedAt={checkedAt}
        domainId={1}
      />
    )
    const { rerender } = render(tab('none', '2026-01-01T00:00:00Z'))
    expect(screen.getByText(/v=DMARC1; p=none/)).toBeTruthy()
    rerender(tab('reject', '2026-01-02T00:00:00Z'))
    expect(screen.getByText(/v=DMARC1; p=reject/)).toBeTruthy()
  })
})

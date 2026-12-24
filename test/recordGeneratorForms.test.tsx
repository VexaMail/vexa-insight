// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { MtaStsGenerator } from '../src/components/diagnostics/generator/MtaStsGenerator'
import { TlsRptGenerator } from '../src/components/diagnostics/generator/TlsRptGenerator'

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
})

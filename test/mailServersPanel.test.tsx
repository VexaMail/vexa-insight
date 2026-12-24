// @vitest-environment jsdom
import type { MailServerCheck, MailServersReport } from '@/types/mail-servers'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MailServersPanel } from '../src/components/diagnostics/mail-servers/MailServersPanel'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const server: MailServerCheck = {
  host: 'mx.example.com',
  status: 'ok',
  problem: null,
  address: '192.0.2.1',
  banner: 'mx.example.com ESMTP',
  tlsVersion: 'TLSv1.3',
  certificate: {
    subject: 'mx.example.com',
    issuer: 'Example',
    validTo: '2026-10-11T00:00:00.000Z',
  },
}
const reportOf = (...servers: MailServerCheck[]): MailServersReport => ({
  checkedAt: '2026-10-01T00:00:00.000Z',
  servers,
  skipped: 0,
})

describe('MailServersPanel', () => {
  it('runs the test on request and warns of a certificate about to expire', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ data: reportOf(server) }))
    vi.stubGlobal('fetch', fetchMock)
    render(<MailServersPanel domainId={7} stored={null} />)
    expect(screen.getByText('Not tested yet.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Test now' }))
    const expiry = await screen.findByText('valid until 2026-10-11 (10 days)')
    expect(expiry.className).toContain('text-danger')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/domains/7/mail-servers/check',
      { method: 'POST' },
    )
  })

  it('keeps the last result next to the error of a failed test', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(Response.json({ error: { message: 'No DNS' } })),
    )
    render(<MailServersPanel domainId={7} stored={reportOf(server)} />)
    fireEvent.click(screen.getByRole('button', { name: 'Test again' }))
    expect((await screen.findByRole('alert')).textContent).toBe('No DNS')
    expect(screen.getByText('Encrypted')).toBeTruthy()
  })

  it('blames port 25 only when no server answers', () => {
    const silent = {
      ...server,
      status: 'unreachable',
      certificate: null,
    } as const
    const hint = /may block outgoing/
    const { rerender } = render(
      <MailServersPanel domainId={7} stored={reportOf(silent)} />,
    )
    expect(screen.getByText(hint)).toBeTruthy()
    rerender(
      <MailServersPanel
        key="other"
        domainId={7}
        stored={reportOf(silent, { ...server, host: 'b.example.com' })}
      />,
    )
    expect(screen.queryByText(hint)).toBeNull()
  })
})

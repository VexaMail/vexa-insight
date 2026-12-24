// @vitest-environment jsdom
import { PublicDkimLookup } from '@/components/public-site'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('PublicDkimLookup', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('sends no request for a selector that is only spaces', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(<PublicDkimLookup />)
    fireEvent.change(screen.getByLabelText('Domain'), {
      target: { value: 'example.com' },
    })
    fireEvent.change(screen.getByLabelText('DKIM selector'), {
      target: { value: '   ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Look up DKIM key' }))
    expect((await screen.findByRole('alert')).textContent).toContain('selector')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('shows what the key at the selector is', async () => {
    const check = {
      name: 'DKIM',
      status: 'attention',
      summary: '1 signing key found at selector s1, none usable.',
      recommendation: 'Publish it again.',
      records: ['s1: v=DKIM1; p='],
      dkimKeys: [
        { selector: 's1', verdict: 'revoked', detail: 'It is empty.' },
      ],
    }
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(Response.json({ checks: [check] })),
    )
    render(<PublicDkimLookup />)
    fireEvent.change(screen.getByLabelText('Domain'), {
      target: { value: 'example.com' },
    })
    fireEvent.change(screen.getByLabelText('DKIM selector'), {
      target: { value: 's1' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Look up DKIM key' }))
    const keys = await screen.findByRole('list', { name: 'DKIM keys' })
    expect(keys.textContent).toBe('s1RevokedIt is empty.')
  })
})

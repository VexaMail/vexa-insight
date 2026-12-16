// @vitest-environment jsdom
import { PublicDkimLookup } from '@/components/public-site'
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

describe('PublicDkimLookup', () => {
  afterEach(() => {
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
})

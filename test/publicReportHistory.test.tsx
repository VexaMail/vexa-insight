// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PublicReportHistory } from '../src/components/public-site/PublicReportHistory'
import { savePublicHistory } from '../src/components/public-site/savePublicHistory'
import type { PublicDomainReport } from '../src/types/public-check/PublicDomainReport'

const scan = (minute: number, record: string): PublicDomainReport => ({
  domain: 'example.com',
  checkedAt: new Date(Date.UTC(2026, 0, 1, 0, minute)).toISOString(),
  score: { value: 1, spf: 1, dmarc: 1 },
  checks: [
    {
      name: 'SPF',
      status: 'pass',
      summary: '',
      recommendation: '',
      records: [record],
    },
  ],
})

describe('PublicReportHistory', () => {
  let failWrites = false
  beforeEach(() => {
    failWrites = false
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (failWrites) throw new Error('full')
        data.set(k, v)
      },
    })
    savePublicHistory(scan(1, 'oldest'))
    savePublicHistory(scan(2, 'older'))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('compares with the latest scan first and with any older one on request', async () => {
    render(<PublicReportHistory report={scan(3, 'now')} />)
    expect(await screen.findByText('− older')).toBeTruthy()
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: scan(1, '').checkedAt },
    })
    expect(screen.getByText('− oldest')).toBeTruthy()
    expect(screen.queryByText('− older')).toBeNull()
  })

  it('says a failed clear kept the scans and lets the visitor try again', async () => {
    render(<PublicReportHistory report={scan(3, 'now')} />)
    await screen.findByText('− older')
    const clear = screen.getByRole<HTMLButtonElement>('button', {
      name: /Clear saved history/,
    })
    failWrites = true
    fireEvent.click(clear)
    expect(screen.getByRole('status').textContent).toContain('still here')
    expect(screen.getByText('− older')).toBeTruthy()
    expect(clear.disabled).toBe(false)
    failWrites = false
    fireEvent.click(clear)
    expect(screen.getByText(/No earlier scan/)).toBeTruthy()
    expect(clear.disabled).toBe(true)
  })
})

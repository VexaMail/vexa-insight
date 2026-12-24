// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearPublicHistory } from '../src/components/public-site/clearPublicHistory'
import { readPublicHistory } from '../src/components/public-site/readPublicHistory'
import { savePublicHistory } from '../src/components/public-site/savePublicHistory'
import type { PublicDomainReport } from '../src/types/public-check/PublicDomainReport'

const make = (domain: string, selector: string, n: number) =>
  ({
    domain,
    selector,
    checkedAt: new Date(Date.UTC(2026, 0, 1, 0, n)).toISOString(),
    score: {} as PublicDomainReport['score'],
    checks: [],
  }) satisfies PublicDomainReport

describe('public history storage', () => {
  let failReads = false
  let failWrites = false
  beforeEach(() => {
    failReads = false
    failWrites = false
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => {
        if (failReads) throw new Error('denied')
        return data.get(k) ?? null
      },
      setItem: (k: string, v: string) => {
        if (failWrites) throw new Error('full')
        data.set(k, v)
      },
    })
  })
  it('ignores malformed stored entries and still saves', () => {
    localStorage.setItem('vexa-public-history', '[null,1,{"domain":"x"}]')
    expect(readPublicHistory()).toEqual([])
    expect(savePublicHistory(make('a.com', 's', 1)).status).toBe('saved')
  })
  it('drops a stored report whose DKIM key details are malformed', () => {
    const check = {
      name: 'DKIM',
      status: 'unknown',
      summary: '',
      recommendation: '',
      records: [],
    }
    const key = { selector: 's1', verdict: 'usable', detail: 'RSA' }
    const stored = [undefined, [key], [{ ...key, verdict: 'x' }]].map(
      (dkimKeys, index) => ({
        ...make(`d${String(index)}.example.com`, 's', index),
        checks: [{ ...check, dkimKeys }],
      }),
    )
    localStorage.setItem('vexa-public-history', JSON.stringify(stored))
    expect(readPublicHistory()).toHaveLength(2)
  })
  it('keeps the latest 10 per domain across selectors', () => {
    for (let i = 0; i < 11; i++)
      savePublicHistory(make('a.com', `s${String(i)}`, i))
    expect(readPublicHistory()).toHaveLength(10)
  })
  it('clears only the given domain', () => {
    savePublicHistory(make('a.com', 's', 1))
    savePublicHistory(make('b.com', 's', 2))
    expect(clearPublicHistory('a.com')).toBe(true)
    expect(readPublicHistory()?.map((r) => r.domain)).toEqual(['b.com'])
  })
  it('reports unavailable storage', () => {
    failWrites = true
    expect(savePublicHistory(make('a.com', 's', 1)).status).toBe('not-saved')
  })
  it('never writes over a history it could not read', () => {
    savePublicHistory(make('b.com', 's', 1))
    failReads = true
    expect(savePublicHistory(make('a.com', 's', 2)).status).toBe('not-saved')
    expect(clearPublicHistory('a.com')).toBe(false)
    failReads = false
    expect(readPublicHistory()?.map((r) => r.domain)).toEqual(['b.com'])
  })
  it('starts again from a history that is not JSON', () => {
    localStorage.setItem('vexa-public-history', '{broken')
    expect(savePublicHistory(make('a.com', 's', 1)).status).toBe('saved')
    expect(readPublicHistory()).toHaveLength(1)
  })
})

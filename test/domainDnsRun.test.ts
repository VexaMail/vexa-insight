import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeHealthyDnsDiagnostics } from './setup/makeHealthyDnsDiagnostics'
import { resetSpfDiagnosticsCache } from './setup/resetSpfDiagnosticsCache'

const state = vi.hoisted(() => ({
  runs: 0,
  failedHost: '',
  visible: true,
}))
const refresh = vi.hoisted(() => vi.fn())

vi.mock('next/cache', () => ({ refresh }))
vi.mock('@/services/auth', () => ({
  requireActionPermission: vi.fn(async () => Promise.resolve()),
}))
vi.mock('@/services/reports', () => ({
  getDomainByName: vi.fn(async (name: string) =>
    Promise.resolve(state.visible ? { id: 1, name } : null),
  ),
}))
vi.mock(
  '@/services/diagnostics',
  async () => import('../src/services/diagnostics/forgetDomainDnsRun'),
)
vi.mock('../src/services/diagnostics/getReportedDkimSelectors', () => ({
  getReportedDkimSelectors: vi.fn(async () => Promise.resolve([])),
}))
vi.mock('../src/services/diagnostics/getDomainDnsRecords', () => ({
  getDomainDnsRecords: vi.fn(async (domain: string) => {
    state.runs += 1
    const { markDnsLookupFailure } =
      await import('../src/services/diagnostics/markDnsLookupFailure')
    if (state.failedHost) markDnsLookupFailure(state.failedHost)
    return makeHealthyDnsDiagnostics({
      domain,
      dkim: [{ selector: 's1', record: 'v=DKIM1; p=x', valid: true }],
    })
  }),
}))

const { getDomainDnsRun } =
  await import('../src/services/diagnostics/getDomainDnsRun')
const { rerunDomainDiagnostics } =
  await import('../src/actions/rerunDomainDiagnostics')

const DOMAIN = 'example.com'
const SUBDOMAIN = 'mail.example.com'

afterEach(() => {
  vi.useRealTimers()
  refresh.mockReset()
  resetSpfDiagnosticsCache()
  Object.assign(state, { runs: 0, failedHost: '', visible: true })
})

describe('a domain DNS run', () => {
  it('is shown again with its own time until it is five minutes old', async () => {
    vi.useFakeTimers({ now: Date.parse('2026-10-19T12:00:00.000Z') })
    const first = await getDomainDnsRun(1, DOMAIN)
    vi.advanceTimersByTime(4 * 60 * 1000)
    expect(await getDomainDnsRun(1, DOMAIN)).toEqual(first)
    expect(state.runs).toBe(1)
    vi.advanceTimersByTime(2 * 60 * 1000)
    const later = await getDomainDnsRun(1, DOMAIN)
    expect(later.checkedAt).toBe('2026-10-19T12:06:00.000Z')
    expect(state.runs).toBe(2)
  })

  it('is repeated when a failed lookup left it incomplete', async () => {
    state.failedHost = DOMAIN
    const run = await getDomainDnsRun(1, DOMAIN)
    expect(run.failedHosts).toEqual([DOMAIN])
    await getDomainDnsRun(1, DOMAIN)
    expect(state.runs).toBe(2)
  })

  it('is reused when only a retired selector does not answer', async () => {
    state.failedHost = `old._domainkey.${DOMAIN}`
    await getDomainDnsRun(1, DOMAIN)
    await getDomainDnsRun(1, DOMAIN)
    expect(state.runs).toBe(1)
  })
})

describe('Run diagnostics', () => {
  it('looks up that domain again and leaves the others alone', async () => {
    await getDomainDnsRun(1, DOMAIN)
    await getDomainDnsRun(2, SUBDOMAIN)
    await rerunDomainDiagnostics(DOMAIN)
    expect(refresh).toHaveBeenCalledOnce()
    await getDomainDnsRun(2, SUBDOMAIN)
    expect(state.runs).toBe(2)
    await getDomainDnsRun(1, DOMAIN)
    expect(state.runs).toBe(3)
  })

  it('does not touch a domain the caller cannot see', async () => {
    await getDomainDnsRun(1, DOMAIN)
    state.visible = false
    await rerunDomainDiagnostics(DOMAIN)
    await getDomainDnsRun(1, DOMAIN)
    expect(state.runs).toBe(1)
  })
})

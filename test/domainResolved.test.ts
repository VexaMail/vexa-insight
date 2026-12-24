import { isDomainResolved } from '@/utils/diagnostics'
import { expect, it } from 'vitest'
import { makeDnsDiagnostics } from './setup/makeDnsDiagnostics'

it('finds a subdomain that has no name servers of its own', () => {
  const none = makeDnsDiagnostics({ nsRecords: [], aRecords: [], mx: [] })
  expect(isDomainResolved(none)).toBe(false)
  expect(isDomainResolved({ ...none, aRecords: ['192.0.2.1'] })).toBe(true)
  expect(isDomainResolved({ ...none, txtRecords: [['v=spf1 -all']] })).toBe(
    true,
  )
})

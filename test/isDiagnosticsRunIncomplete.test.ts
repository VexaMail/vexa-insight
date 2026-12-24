import { isDiagnosticsRunIncomplete } from '@/utils/diagnostics'
import { describe, expect, it } from 'vitest'

const DOMAIN = 'example.com'
const RETIRED = `retired._domainkey.${DOMAIN}`

describe('isDiagnosticsRunIncomplete', () => {
  it.each([
    ['nothing failed', false, [], false],
    ['a selector failed and no key is known', false, [RETIRED], true],
    ['a selector failed beside a valid key', true, [RETIRED], false],
    ['another record failed too', true, [RETIRED, `_dmarc.${DOMAIN}`], true],
  ])('when %s', (_case, valid, failedHosts, expected) => {
    const dkim = [{ selector: 'mail', record: null, valid }]
    expect(
      isDiagnosticsRunIncomplete({ domain: DOMAIN, dkim }, failedHosts),
    ).toBe(expected)
  })
})

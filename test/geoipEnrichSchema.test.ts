import { describe, expect, it } from 'vitest'
import { geoipEnrichSchema } from '../src/validators/geoip'

describe('geoipEnrichSchema', () => {
  it('accepts IPv4 and IPv6 and trims the value', () => {
    for (const ip of ['203.0.113.5', '2001:db8::1']) {
      expect(geoipEnrichSchema.safeParse({ ip: ` ${ip} ` }).data).toEqual({
        ip,
      })
    }
  })

  it('rejects a string that is not an address', () => {
    for (const ip of ['', '   ', 'x', '203.0.113.5/24', 'mail.example.com']) {
      const parsed = geoipEnrichSchema.safeParse({ ip })
      expect(parsed.error?.issues[0]?.message).toBe(
        'ip must be a valid IP address',
      )
    }
  })

  it('rejects a missing ip and non-object bodies', () => {
    for (const body of [{}, { ip: 5 }, { ip: null }, null, 'x', 5, []]) {
      const parsed = geoipEnrichSchema.safeParse(body)
      expect(parsed.error?.issues[0]?.message).toBe('ip must be a valid string')
    }
  })
})

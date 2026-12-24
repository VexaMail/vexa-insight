import {
  base32Encode,
  matchTotpStep,
  normalizeRecoveryCode,
  totpCode,
  totpUri,
} from '@/utils/totp'
import { describe, expect, it } from 'vitest'

// The SHA-1 key and the last six digits of the values in RFC 6238, appendix B.
const SECRET = base32Encode(Buffer.from('12345678901234567890'))

describe('totpCode', () => {
  it.each([
    [59, '287082'],
    [1_111_111_109, '081804'],
    [1_111_111_111, '050471'],
    [1_234_567_890, '005924'],
    [2_000_000_000, '279037'],
    [20_000_000_000, '353130'],
  ])('gives the RFC 6238 value at %i seconds', (seconds, code) => {
    expect(totpCode(SECRET, Math.floor(seconds / 30))).toBe(code)
  })

  it('writes the key the way RFC 4648 does', () => {
    expect(SECRET).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')
    expect(base32Encode(Buffer.from('foob'))).toBe('MZXW6YQ')
  })
})

describe('matchTotpStep', () => {
  const now = 1_111_111_111_000
  const step = Math.floor(now / 30_000)

  it('takes the codes next to the current one and no others', () => {
    for (const near of [step - 1, step, step + 1]) {
      expect(matchTotpStep(SECRET, totpCode(SECRET, near), now)).toBe(near)
    }
    expect(matchTotpStep(SECRET, totpCode(SECRET, step - 2), now)).toBeNull()
    expect(matchTotpStep(SECRET, totpCode(SECRET, step + 2), now)).toBeNull()
  })
})

it('names the instance and the account in the QR address', () => {
  expect(totpUri(SECRET, 'me@example.com')).toBe(
    `otpauth://totp/Vexa%20Insight%3Ame%40example.com?secret=${SECRET}&issuer=Vexa%20Insight`,
  )
})

it('reads a recovery code however it was typed', () => {
  expect(normalizeRecoveryCode(' ABcde fghi2 ')).toBe('abcdefghi2')
})

import type { PublicDkimAnswer } from '../../types/public-check/PublicDkimAnswer'
import { isDkimKeyRecord } from '../../validators/diagnostics/isDkimKeyRecord'
import { parseDkimRecord } from '../diagnostics/parseDkimRecord'

/** Reads the TXT answer of one selector; null when it holds no DKIM key. */
export function readPublicDkimKey(
  selector: string,
  answer: readonly (readonly string[])[],
): PublicDkimAnswer | null {
  const records = answer.map((chunks) => chunks.join(''))
  const record = records.find((text) => isDkimKeyRecord(text))
  if (record === undefined) return null
  const found = { selector, records }
  if (records.length > 1) {
    return {
      ...found,
      verdict: 'invalid',
      detail: `${String(records.length)} TXT records are published here; receivers expect one.`,
    }
  }
  const parsed = parseDkimRecord({ selector, record, valid: true })
  if (/(?:^|;)\s*p\s*=\s*(?:;|$)/.test(record)) {
    return {
      ...found,
      verdict: 'revoked',
      detail: 'The published key is empty, which means it was revoked.',
    }
  }
  if (!parsed.valid) {
    return { ...found, verdict: 'invalid', detail: parsed.errors.join(' ') }
  }
  const algorithm = parsed.keyType === 'ed25519' ? 'Ed25519' : 'RSA'
  return {
    ...found,
    verdict: parsed.warnings?.length ? 'short' : 'usable',
    detail: `${algorithm}, ${String(parsed.keyLengthBits)} bits`,
  }
}

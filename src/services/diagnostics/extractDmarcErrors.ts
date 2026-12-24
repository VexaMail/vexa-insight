import { validateDmarcTag } from '@/validators/diagnostics'
import { VALID_DMARC_POLICIES } from './validDmarcPolicies'

/**
 * What makes a DMARC record invalid; empty when it is valid. Tags receivers
 * have to ignore are not errors, see `extractDmarcNotes`.
 */
export function extractDmarcErrors(dmarcRecord: string): string[] {
  const errors: string[] = []

  if (!dmarcRecord.startsWith('v=DMARC1')) {
    errors.push('Record must start with v=DMARC1.')
    return errors
  }

  const tags = dmarcRecord
    .split(';')
    .map((t) => t.trim())
    .filter((t) => t.length > 0)

  const tagNames = new Set<string>()
  for (const tag of tags) {
    const eqIdx = tag.indexOf('=')
    if (eqIdx === -1) {
      errors.push(`Tag "${tag}" has no value (missing "=").`)
      continue
    }
    const name = tag.substring(0, eqIdx).trim().toLowerCase()
    if (name === 'v') {
      tagNames.add(name)
      continue
    }
    if (tagNames.has(name)) {
      errors.push(`Duplicate tag "${name}".`)
    }
    tagNames.add(name)
    const value = tag.substring(eqIdx + 1).trim()
    const tagError = validateDmarcTag(name, value, VALID_DMARC_POLICIES)
    if (tagError) errors.push(tagError)
  }

  if (!tagNames.has('p')) {
    errors.push('Required tag "p" (policy) is missing.')
  }

  return errors
}

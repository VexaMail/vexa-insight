import type { PublicDmarcPolicy } from '../../types/public-check/PublicDmarcPolicy'
import { extractDmarcErrors } from '../diagnostics/extractDmarcErrors'
import { parseDmarcPct } from '../diagnostics/parseDmarcPct'
import { parseDmarcPolicy } from '../diagnostics/parseDmarcPolicy'

export function parsePublicDmarcPolicy(record: string): PublicDmarcPolicy {
  const issues = extractDmarcErrors(record)
  return {
    valid: issues.length === 0,
    policy: parseDmarcPolicy(record),
    percentage: parseDmarcPct(record),
    issues,
  }
}

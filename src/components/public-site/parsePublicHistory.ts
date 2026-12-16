import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import { isPublicDomainReport } from './isPublicDomainReport'

/** The well-formed scans in the stored text; text that is not JSON holds none. */
export function parsePublicHistory(text: string | null): PublicDomainReport[] {
  try {
    const parsed: unknown = JSON.parse(text ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isPublicDomainReport) : []
  } catch {
    return []
  }
}

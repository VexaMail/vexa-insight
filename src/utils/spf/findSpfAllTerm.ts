import type { SpfTermParts } from '@/types/diagnostics'
import { readSpfTerms } from './readSpfTerms'

/** The `all` mechanism that decides for unlisted senders: the first one. */
export function findSpfAllTerm(record: string): SpfTermParts | null {
  return (
    readSpfTerms(record).find(
      (term) => term.name === 'all' && term.rest === '',
    ) ?? null
  )
}

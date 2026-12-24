import { readSpfTerms } from '@/utils/spf'

/** The record up to its first `all`; later mechanisms are never tested. */
export function truncateSpfAfterAll(record: string): string {
  const all = readSpfTerms(record).findIndex(
    (term) => term.name === 'all' && term.rest === '',
  )
  if (all === -1) return record
  return record
    .trim()
    .split(/\s+/)
    .slice(0, all + 2)
    .join(' ')
}

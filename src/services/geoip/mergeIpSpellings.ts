import { getDb } from '@/lib/db'
import { findOtherIpSpellings } from './findOtherIpSpellings'
import { mergeIpAddressRow } from './mergeIpAddressRow'
import { renameIpInTables } from './renameIpInTables'

/**
 * Brings the addresses stored before `normalizeIp` wrote IPv6 in one form to
 * that form, joining the rows of a source that was stored under several.
 * Returns how many spellings were replaced; none is left after the first run.
 */
export function mergeIpSpellings(): number {
  return getDb().transaction((tx) => {
    const spellings = findOtherIpSpellings(tx)
    for (const { from, to } of spellings) {
      mergeIpAddressRow(tx, from, to)
      renameIpInTables(tx, from, to)
    }
    return spellings.length
  })
}

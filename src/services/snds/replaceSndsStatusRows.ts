import { getDb, sndsIpStatus } from '@/lib/db'
import type { SndsStatusRow } from '@/types/snds'
import { SQL_BATCH_ROWS, toBatches } from '@/utils/batches'

/** Replaces the stored IP status list with the current one. */
export function replaceSndsStatusRows(
  rows: readonly SndsStatusRow[],
  fetchedAt: Date,
): number {
  getDb().transaction((tx) => {
    tx.delete(sndsIpStatus).run()
    for (const batch of toBatches(rows, SQL_BATCH_ROWS)) {
      tx.insert(sndsIpStatus)
        .values(batch.map((row) => ({ ...row, fetchedAt })))
        .run()
    }
  })
  return rows.length
}

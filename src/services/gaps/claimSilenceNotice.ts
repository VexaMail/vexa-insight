import { SILENCE_CATCH_UP_DAYS } from '@/constants/gaps'
import { getDb, silenceNotices } from '@/lib/db'
import type { Silence } from '@/types/gaps'
import { DAY_SECONDS } from '@/utils/dates'
import { lt } from 'drizzle-orm'

/**
 * Records that a silence is announced now. Returns false when it already was.
 * Records are dropped long after their silence stopped being due.
 */
export function claimSilenceNotice(silence: Silence, nowMs: number): boolean {
  const announcedAt = Math.floor(nowMs / 1000)
  const db = getDb()
  db.delete(silenceNotices)
    .where(
      lt(
        silenceNotices.announcedAt,
        announcedAt - 10 * SILENCE_CATCH_UP_DAYS * DAY_SECONDS,
      ),
    )
    .run()
  return (
    db
      .insert(silenceNotices)
      .values({ ...silence, announcedAt })
      .onConflictDoNothing()
      .run().changes > 0
  )
}

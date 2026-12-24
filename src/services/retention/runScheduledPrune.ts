import { log } from '@/utils/log'
import { pruneTables } from './pruneTables'

/** Cron entry point for the daily retention prune; never throws. */
export async function runScheduledPrune(): Promise<void> {
  try {
    const removed = await pruneTables()
    if (Object.values(removed).some((rows) => rows > 0)) {
      log.info('retention.pruned', removed)
    }
  } catch (err) {
    log.error('retention.prune_failed', {
      err: err instanceof Error ? err.message : String(err),
    })
  }
}

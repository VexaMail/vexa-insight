import { isInstalled } from '@/services/install'
import { log } from '@/utils/log'
import { getPollStatusFromDb } from './getPollStatusFromDb'
import { isScheduledIngestDue } from './isScheduledIngestDue'
import { checkAndRecoverStuckJob } from './recoverStuckJob'
import { runIngestJob } from './runIngestJob'

/**
 * One tick of the ingest scheduler. The settings are read on every tick, so a
 * mailbox or interval saved after boot takes effect without a restart.
 */
export async function runScheduledIngest(): Promise<void> {
  try {
    if (!(await isScheduledIngestDue(new Date()))) return
    await checkAndRecoverStuckJob()
    if ((await getPollStatusFromDb()).isRunning) return

    const result = await runIngestJob()
    log.info(
      `[ingest] run: processed=${String(result.processed)} ingested=${String(result.ingested)} skipped=${String(result.skipped)} errors=${String(result.errorCount)}`,
    )
  } catch (err) {
    // Settings cannot be read before the installation is finished.
    if (!isInstalled()) return
    console.error('[scheduler] scheduled ingest failed:', err)
  }
}

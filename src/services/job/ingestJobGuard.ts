import type { IngestJobLock } from './IngestJobLock'
import type { IngestJobLockHolder } from './IngestJobLockHolder'

/**
 * Keeps two ingests from running at once, whatever `poll_status` says. Lives
 * on `globalThis` because Next.js bundles the scheduler and the trigger route
 * separately, and each would otherwise hold a lock of its own.
 */
export const ingestJobGuard: IngestJobLock = ((
  globalThis as IngestJobLockHolder
).__vexaIngestJobLock ??= { held: false })

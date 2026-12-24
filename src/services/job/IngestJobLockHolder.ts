import type { IngestJobLock } from './IngestJobLock'

/** The global object, as the place the ingest lock lives. */
export type IngestJobLockHolder = typeof globalThis & {
  __vexaIngestJobLock?: IngestJobLock
}

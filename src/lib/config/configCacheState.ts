import type { ConfigCache } from './ConfigCache'
import type { ConfigCacheHolder } from './ConfigCacheHolder'

/**
 * The parsed settings of this process. Lives on `globalThis` because Next.js
 * bundles `instrumentation.ts` and each route handler separately: with one
 * module-scope copy per bundle, saving settings would clear only the route's
 * copy and the scheduler would keep polling with the old ones.
 */
export const configCacheState: ConfigCache = ((
  globalThis as ConfigCacheHolder
).__vexaConfigCache ??= { cached: null })

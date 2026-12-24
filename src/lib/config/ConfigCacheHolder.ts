import type { ConfigCache } from './ConfigCache'

/** The global object, as the place the config cache lives. */
export type ConfigCacheHolder = typeof globalThis & {
  __vexaConfigCache?: ConfigCache
}

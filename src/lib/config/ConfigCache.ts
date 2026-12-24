import type { AppConfig } from '@/types/config'

/** The parsed settings; null until the first read or after a change. */
export type ConfigCache = { cached: AppConfig | null }

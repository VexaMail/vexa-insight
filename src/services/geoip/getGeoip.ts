import { env } from '@/lib/env'
import type { GeoipLookup } from '@/types/geoip'
import path from 'node:path'
import { hasGeoipData } from './hasGeoipData'

/**
 * Lazily imports geoip-lite on first use. The library reads GEODATADIR and
 * opens its .dat files at import time, and those files only exist after an
 * authenticated MaxMind download — a top-level import makes `next build`
 * fail on every clean checkout while collecting page data for the geoip
 * routes. GEODATADIR is set here, before the import, because geoip-lite
 * reads it from process.env at import time; this is the single place that
 * assigns it.
 *
 * When no database exists yet, ingestion must still work: country lookups
 * answer null until one is downloaded from Settings. The library is not
 * imported at all then, because Node remembers a failed import and would
 * answer every later one with the same error, download or not.
 */
export const getGeoip = (() => {
  let geoipModule: GeoipLookup | null = null
  let warned = false

  return async function getGeoip(): Promise<GeoipLookup> {
    if (geoipModule) return geoipModule
    const dataDir =
      env.GEODATADIR ??
      path.join(/* turbopackIgnore: true */ process.cwd(), 'data', 'geoip')
    process.env.GEODATADIR = dataDir
    if (!hasGeoipData(dataDir)) {
      if (!warned) {
        warned = true
        console.warn(
          '[geoip] No GeoIP database found; country lookups return null until one is downloaded from Settings > GeoIP.',
        )
      }
      return { lookup: () => null, hasNoData: true }
    }
    geoipModule = await import('geoip-lite')
    return geoipModule
  }
})()

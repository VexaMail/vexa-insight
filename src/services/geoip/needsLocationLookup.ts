import type { GeoipLookup } from '@/types/geoip'
import { isLocationStale } from './isLocationStale'

/**
 * Whether to look a stored address up again. Without a database the answer is
 * always null, which must not replace the country already known.
 */
export function needsLocationLookup(
  geoip: GeoipLookup,
  locationLastUpdate: Date | null,
  now: Date,
): boolean {
  return geoip.hasNoData !== true && isLocationStale(locationLastUpdate, now)
}

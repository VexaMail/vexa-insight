import fs from 'node:fs'
import path from 'node:path'

/**
 * Whether `dataDir` holds data geoip-lite can open. It reads the city files
 * and falls back to the country ones, separately for IPv4 and IPv6.
 */
export function hasGeoipData(dataDir: string): boolean {
  const has = (name: string) => fs.existsSync(path.join(dataDir, name))
  const hasIpv4 =
    has('geoip-country.dat') ||
    (has('geoip-city.dat') && has('geoip-city-names.dat'))
  return hasIpv4 && (has('geoip-country6.dat') || has('geoip-city6.dat'))
}

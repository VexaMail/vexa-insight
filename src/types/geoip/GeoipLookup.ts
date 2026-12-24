import type GeoIp from 'geoip-lite'

/**
 * The slice of geoip-lite the application uses. Narrowed so a null-object can
 * stand in when no database has been downloaded yet.
 */
export type GeoipLookup = Pick<typeof GeoIp, 'lookup'> &
  Partial<Pick<typeof GeoIp, 'reloadData'>> & {
    /** Set on the stand-in: its null answers say nothing about an address. */
    readonly hasNoData?: boolean
  }

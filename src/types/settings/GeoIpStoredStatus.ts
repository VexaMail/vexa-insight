/** The MaxMind settings the server reports, plus the setters the UI updates. */
export type GeoIpStoredStatus = {
  /** The stored settings could not be read, so the rest is unknown. */
  readonly loadFailed: boolean
  readonly hasLicenseKey: boolean
  readonly setHasLicenseKey: (has: boolean) => void
  readonly lastUpdate: string | null
  readonly setLastUpdate: (at: string | null) => void
  readonly errorStatus: string | null
  readonly setErrorStatus: (error: string | null) => void
}

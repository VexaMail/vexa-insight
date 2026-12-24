'use client'

import type { GeoIpStoredStatus } from '@/types/settings'
import { fetchGeoIpSettings } from '@/utils/settings'
import { useEffect, useState } from 'react'

/** Loads the stored GeoIP settings once a key is available. */
export function useGeoIpStoredStatus(apiKey: string): GeoIpStoredStatus {
  const [loadFailed, setLoadFailed] = useState(false)
  const [hasLicenseKey, setHasLicenseKey] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<string | null>(null)

  useEffect(() => {
    if (!apiKey) return
    const loadSettings = async () => {
      const settings = await fetchGeoIpSettings(apiKey)
      setLoadFailed(settings === null)
      if (!settings) return
      setHasLicenseKey(settings.hasLicenseKey)
      setLastUpdate(settings.geoipLastDbUpdateAt)
      setErrorStatus(settings.geoipLastDbUpdateError)
    }
    void loadSettings()
  }, [apiKey])

  return {
    loadFailed,
    hasLicenseKey,
    setHasLicenseKey,
    lastUpdate,
    setLastUpdate,
    errorStatus,
    setErrorStatus,
  }
}

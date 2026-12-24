import type { GeoIpProgressEvent } from '@/types/geoipProgress'
import type { ChildProcess } from 'node:child_process'
import { recordGeoIpUpdateOutcome } from './recordGeoIpUpdateOutcome'
import { reloadGeoipData } from './reloadGeoipData'
import { resolveUnknownCountries } from './resolveUnknownCountries'

/**
 * Settles when the updater exits, after its outcome is stored and this process
 * answers from the new data.
 */
export async function awaitGeoIpUpdater(
  child: ChildProcess,
  settingsId: number,
  onProgress: ((event: GeoIpProgressEvent) => void) | undefined,
): Promise<void> {
  const code = await new Promise<number | null>((resolve, reject) => {
    child.on('error', reject)
    child.on('exit', resolve)
  })
  const errStr = await recordGeoIpUpdateOutcome(settingsId, code)
  if (errStr !== null) throw new Error(errStr)

  onProgress?.({ step: 'Loading the new database...', progress: 99 })
  await reloadGeoipData()
  await resolveUnknownCountries()
  onProgress?.({ step: 'Database updated successfully!', progress: 100 })
}

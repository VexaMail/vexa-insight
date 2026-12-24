import { getGeoip } from './getGeoip'

/** Makes this process answer from the database files now on disk. */
export async function reloadGeoipData(): Promise<void> {
  const { reloadData } = await getGeoip()
  if (!reloadData) return
  await new Promise<void>((resolve, reject) => {
    reloadData((err?: unknown) => {
      if (err instanceof Error) reject(err)
      else resolve()
    })
  })
}

import path from 'node:path'
import { isUnsafeZipEntryName } from './isUnsafeZipEntryName'

/**
 * Whether a zip entry is a report: a safely named XML file that is not one of
 * the metadata files macOS adds beside each real one.
 */
export function isZipReportEntryName(name: string): boolean {
  if (isUnsafeZipEntryName(name)) return false
  if (name.startsWith('__MACOSX/')) return false
  const base = path.posix.basename(name).toLowerCase()
  return base.endsWith('.xml') && !base.startsWith('._')
}

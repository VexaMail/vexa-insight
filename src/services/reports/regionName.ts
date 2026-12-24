import { regionNames } from './regionNames'

/** English name of a country code; the code itself when it is not a region. */
export function regionName(code: string | null): string | undefined {
  if (!code) return undefined
  try {
    return regionNames.of(code)
  } catch {
    return code
  }
}

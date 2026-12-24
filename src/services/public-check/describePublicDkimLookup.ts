import type { PublicDkimKey } from '../../types/public-check/PublicDkimKey'

/** One sentence on what the DKIM lookup found. */
export function describePublicDkimLookup(
  keys: readonly PublicDkimKey[],
  selector: string | undefined,
  unavailable: boolean,
): string {
  const where = selector ? `at selector ${selector}` : 'at common selectors'
  const usable = keys.filter(
    (key) => key.verdict === 'usable' || key.verdict === 'short',
  ).length
  const unusable = keys.length - usable
  if (usable > 0) {
    const found = `${String(usable)} usable signing ${usable === 1 ? 'key' : 'keys'} found ${where}.`
    return unusable > 0
      ? `${found} ${String(unusable)} more cannot be used.`
      : found
  }
  if (unusable > 0) {
    return `${String(unusable)} signing ${unusable === 1 ? 'key' : 'keys'} found ${where}, none usable.`
  }
  return unavailable
    ? 'DKIM DNS lookup could not finish; key presence is unknown.'
    : `No signing key found ${where}.`
}

import { randomUUID } from 'node:crypto'
import type { Resolver } from 'node:dns/promises'
import { wildcardDkimProbePrefix } from '../../constants/diagnostics/wildcardDkimProbePrefix'
import type { PublicDkimLookupResult } from '../../types/public-check/PublicDkimLookupResult'
import { KNOWN_SELECTORS } from '../diagnostics/knownSelectors'
import { readPublicDkimKey } from './readPublicDkimKey'
import { resolvePublicTxt } from './resolvePublicTxt'

/**
 * The keys at one selector, or at the common ones. A wildcard revocation
 * answers for every name, so it is not listed as a key of each common selector.
 */
export async function findPublicDkimKeys(
  resolver: Resolver,
  domain: string,
  selector?: string,
): Promise<PublicDkimLookupResult> {
  const lookUp = async (name: string) =>
    resolvePublicTxt(resolver, `${name}._domainkey.${domain}`)
  const names = selector ? [selector] : KNOWN_SELECTORS
  const answers = await Promise.all(names.map(lookUp))
  const keys = names.flatMap(
    (name, index) => readPublicDkimKey(name, answers[index] ?? []) ?? [],
  )
  const unavailable = answers.includes(null)
  if (selector || !keys.some((key) => key.verdict === 'revoked')) {
    return { keys, unavailable }
  }
  const wildcard = await lookUp(`${wildcardDkimProbePrefix}${randomUUID()}`)
  const revokedEverywhere = wildcard?.[0]?.join('')
  return {
    keys: keys.filter(
      (key) =>
        key.verdict !== 'revoked' || key.records[0] !== revokedEverywhere,
    ),
    unavailable,
  }
}

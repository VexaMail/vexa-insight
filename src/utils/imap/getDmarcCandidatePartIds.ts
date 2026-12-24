import { chooseDmarcParts } from './chooseDmarcParts'

/** Part IDs of the DMARC report candidates to download from one message. */
export function getDmarcCandidatePartIds(bodyStructure: unknown): string[] {
  return chooseDmarcParts(bodyStructure).partIds
}

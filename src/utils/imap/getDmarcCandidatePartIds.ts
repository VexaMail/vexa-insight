import { collectCandidateParts } from './collectCandidateParts'
import { MAX_ENCODED_PART_SIZE } from './maxEncodedPartSize'
import { MAX_PARTS_PER_MESSAGE } from './maxPartsPerMessage'

/**
 * Part IDs of the DMARC report candidates to download from one message. All
 * its attachments are held at once, so together they share the size limit of
 * one report; a part without a size counts as a full one.
 */
export function getDmarcCandidatePartIds(bodyStructure: unknown): string[] {
  const partIds: string[] = []
  let budget = MAX_ENCODED_PART_SIZE
  for (const { partId, size } of collectCandidateParts(bodyStructure)) {
    const cost = size ?? MAX_ENCODED_PART_SIZE
    if (cost > budget) continue
    budget -= cost
    partIds.push(partId)
    if (partIds.length === MAX_PARTS_PER_MESSAGE) break
  }
  return partIds
}

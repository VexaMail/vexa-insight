import type { ChosenParts } from '@/types/imap'
import { collectCandidateParts } from './collectCandidateParts'
import { MAX_ENCODED_PART_SIZE } from './maxEncodedPartSize'
import { MAX_PARTS_PER_MESSAGE } from './maxPartsPerMessage'

/**
 * Which DMARC report candidates of one message to download. All its
 * attachments are held at once, so together they share the size limit of one
 * report; a part without a size counts as a full one.
 */
export function chooseDmarcParts(bodyStructure: unknown): ChosenParts {
  const partIds: string[] = []
  const skippedPartIds: string[] = []
  let budget = MAX_ENCODED_PART_SIZE
  for (const { partId, size } of collectCandidateParts(bodyStructure)) {
    const cost = size ?? MAX_ENCODED_PART_SIZE
    if (cost > budget || partIds.length === MAX_PARTS_PER_MESSAGE) {
      skippedPartIds.push(partId)
      continue
    }
    budget -= cost
    partIds.push(partId)
  }
  return { partIds, skippedPartIds }
}

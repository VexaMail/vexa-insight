import type { HeaderBlock } from '@/types/forensic'
import type { DkimSignatureEvidence } from '@/types/message-test'
import { readTagValue } from '@/utils/mail-headers'

/** The domain, selector and algorithm of every DKIM-Signature field. */
export function readDkimSignatures(
  headers: HeaderBlock,
): DkimSignatureEvidence[] {
  return (headers.get('dkim-signature') ?? []).map((signature) => ({
    domain: readTagValue(signature, 'd'),
    selector: readTagValue(signature, 's'),
    algorithm: readTagValue(signature, 'a'),
  }))
}

import type { SourceVerdict } from '@/types/source-reviews'

/** Classification label of a source an operator reviewed. */
export const SOURCE_VERDICT_LABELS: Record<SourceVerdict, string> = {
  legitimate: 'Legitimate sender',
  forwarder: 'Forwarder / list',
  unauthorized: 'Unauthorized',
}

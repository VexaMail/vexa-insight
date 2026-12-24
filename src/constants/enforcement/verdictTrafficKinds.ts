import type { FailingTrafficKind } from '@/types/enforcement'
import type { SourceVerdict } from '@/types/source-reviews'

/** How an operator's verdict makes the readiness check read a source. */
export const VERDICT_TRAFFIC_KINDS: Record<SourceVerdict, FailingTrafficKind> =
  {
    legitimate: 'legitimate',
    forwarder: 'forwarded',
    unauthorized: 'unknown',
  }

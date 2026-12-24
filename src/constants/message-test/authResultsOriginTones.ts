import type { AuthResultsOrigin } from '@/types/message-test'
import type { StatusTone } from '@/types/ui'

export const AUTH_RESULTS_ORIGIN_TONES: Record<AuthResultsOrigin, StatusTone> =
  {
    receiver: 'success',
    unproven: 'warning',
    other: 'neutral',
  }

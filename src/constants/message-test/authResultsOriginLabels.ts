import type { AuthResultsOrigin } from '@/types/message-test'

export const AUTH_RESULTS_ORIGIN_LABELS: Record<AuthResultsOrigin, string> = {
  receiver: 'Written by your server',
  unproven: 'Not proven',
  other: 'Another server, or the sender',
}

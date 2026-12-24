import type { ApiRejection } from '@/types/http'

export function sameOriginRejection(): ApiRejection<403> {
  return {
    status: 403,
    error: {
      code: 'CSRF_REJECTED',
      message:
        'Cross-origin or missing-origin request rejected for mutating endpoint',
    },
  }
}

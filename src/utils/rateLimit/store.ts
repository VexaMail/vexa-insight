import type { RateLimitCounter } from '@/types/http'

export const store = new Map<string, RateLimitCounter>()

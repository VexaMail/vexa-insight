import { env } from '@/lib/env'

/**
 * True when the operator has opted in to installing on a server bound to a
 * specific non-loopback address. See `isLoopbackRequest` for what is checked.
 */
export const ALLOW_REMOTE_INSTALL: boolean =
  env.VEXA_ALLOW_REMOTE_INSTALL === '1'

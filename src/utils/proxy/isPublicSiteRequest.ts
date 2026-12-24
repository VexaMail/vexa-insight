import type { NextRequest } from 'next/server'
import { normalizeHostname } from './normalizeHostname'
import { requestHostnames } from './requestHostnames'

/**
 * True when the request must stay inside the public website: the process runs
 * in public-only mode, or any hostname the request carries is the public one.
 */
export function isPublicSiteRequest(request: NextRequest): boolean {
  if (process.env['PUBLIC_SITE_ONLY'] === 'true') return true
  const publicHost = normalizeHostname(
    process.env['PUBLIC_SITE_HOST'] ?? 'insight.vexamail.com',
  )
  return requestHostnames(request).includes(publicHost)
}

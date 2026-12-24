import { publicPathPrefix } from './publicPathPrefix'
import { setPublicDomainMetadata } from './setPublicDomainMetadata'

export function updatePublicDomainUrl(domain: string, selector?: string): void {
  const path = `${publicPathPrefix()}/${encodeURIComponent(domain)}${selector ? `?selector=${encodeURIComponent(selector)}` : ''}`
  if (`${window.location.pathname}${window.location.search}` !== path)
    window.history.pushState(null, '', path)
  setPublicDomainMetadata(domain)
}

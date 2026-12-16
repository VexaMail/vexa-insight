/** True when a fetch error says the host lookup got no answer in time; a host that does not exist is permanent. */
export function isTemporaryDnsFailure(message: string | undefined): boolean {
  return /\b(?:EAI_AGAIN|ETIMEOUT)\b/.test(message ?? '')
}

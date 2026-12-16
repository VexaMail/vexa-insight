/** 2xx accepted, 4xx deferred (temporary), anything else failed. */
export function classifySmtpReplyCode(
  code: number,
): 'passed' | 'deferred' | 'failed' {
  if (code >= 200 && code < 300) return 'passed'
  if (code >= 400 && code < 500) return 'deferred'
  return 'failed'
}

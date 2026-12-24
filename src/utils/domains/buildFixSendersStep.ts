import type { NextEnforcementStep } from '@/types/domains'
import type { EnforcementReadiness } from '@/types/enforcement'

/** Names the legitimate senders that must pass DMARC before anything else. */
export function buildFixSendersStep(
  readiness: EnforcementReadiness,
): NextEnforcementStep {
  const senders = readiness.failingSourcesByKind.legitimate
  const top = readiness.topFailingSources.find(
    (source) => source.kind === 'legitimate',
  )
  const failing = readiness.failingByKind.legitimate.toLocaleString('en-US')
  const largest = top
    ? ` The largest is ${top.sender?.name ?? top.hostname ?? top.sourceIp}, with ${top.failingMessages.toLocaleString('en-US')}.`
    : ''
  return {
    headline: `Fix ${senders.toLocaleString('en-US')} legitimate ${senders === 1 ? 'sender' : 'senders'} before tightening the policy`,
    detail: `${failing} of their messages failed DMARC in the last ${String(readiness.days)} days.${largest} Align SPF or DKIM with the domain.`,
    simulations: [],
  }
}

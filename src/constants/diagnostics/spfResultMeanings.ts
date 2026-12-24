import type { SpfEvaluationResult, SpfResultMeaning } from '@/types/diagnostics'

/** How each SPF result is coloured and what it means to a receiver. */
export const SPF_RESULT_MEANINGS: Readonly<
  Record<SpfEvaluationResult, SpfResultMeaning>
> = {
  pass: { tone: 'success', meaning: 'The address may send for this domain.' },
  fail: {
    tone: 'danger',
    meaning: 'The record says this address may not send for the domain.',
  },
  softfail: {
    tone: 'warning',
    meaning:
      'The address is probably not allowed to send. DMARC counts this as an SPF failure.',
  },
  neutral: {
    tone: 'warning',
    meaning:
      'The record makes no statement about this address. DMARC counts this as an SPF failure.',
  },
  none: { tone: 'unknown', meaning: 'The domain publishes no SPF record.' },
  permerror: {
    tone: 'danger',
    meaning:
      'The record cannot be evaluated until it is corrected. DMARC counts this as an SPF failure.',
  },
  temperror: {
    tone: 'unknown',
    meaning: 'DNS did not answer in time. Try again later.',
  },
}

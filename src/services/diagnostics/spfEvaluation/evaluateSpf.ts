import type {
  SpfDnsResolver,
  SpfEvaluation,
  SpfEvaluationIdentity,
  SpfEvaluationState,
} from '@/types/diagnostics'
import { SPF_LOOKUP_LIMIT } from '../spfLookupLimit'
import { checkSpfHost } from './checkSpfHost'
import { createSpfResolver } from './createSpfResolver'
import { normalizeSpfIp } from './normalizeSpfIp'
import { runSpfCheck } from './runSpfCheck'
import { SPF_EVALUATION_BUDGET_MS } from './spfEvaluationBudgetMs'
import { spfSenderDomain } from './spfSenderDomain'
import { SPF_VOID_LOOKUP_LIMIT } from './spfVoidLookupLimit'

/**
 * The actual SPF result for one identity, evaluated live against DNS with
 * RFC 7208's macros, mechanism semantics and limits on the path taken. Unlike
 * the record tree's static lookup count, which bounds every path, this
 * reports what a receiver would conclude for this client and sender.
 */
export async function evaluateSpf(
  identity: SpfEvaluationIdentity,
  resolver: SpfDnsResolver = createSpfResolver(),
): Promise<SpfEvaluation> {
  const domain = spfSenderDomain(identity.sender)
  const state: SpfEvaluationState = {
    identity: { ...identity, ip: normalizeSpfIp(identity.ip) },
    resolver,
    checkHost: checkSpfHost,
    deadline: Date.now() + SPF_EVALUATION_BUDGET_MS,
    lookups: 0,
    voidLookups: [],
    steps: [],
  }
  const { result, reason } = await runSpfCheck({ domain, depth: 0 }, state)
  return {
    result,
    reason,
    domain,
    identity: state.identity,
    lookupCount: state.lookups,
    lookupLimit: SPF_LOOKUP_LIMIT,
    voidLookups: state.voidLookups,
    voidLookupLimit: SPF_VOID_LOOKUP_LIMIT,
    steps: state.steps,
  }
}

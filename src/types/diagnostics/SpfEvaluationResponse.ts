import type { SpfEvaluation } from './SpfEvaluation'

/** Body of `POST /api/v1/domains/{id}/dns/spf-evaluation`. */
export type SpfEvaluationResponse = {
  readonly data?: SpfEvaluation
  readonly error?: { readonly message?: string }
}

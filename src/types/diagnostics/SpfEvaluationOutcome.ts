import type { SpfEvaluation } from './SpfEvaluation'

/** An evaluation, or why the requested identity was not evaluated. */
export type SpfEvaluationOutcome =
  | { readonly ok: true; readonly evaluation: SpfEvaluation }
  | { readonly ok: false; readonly message: string }

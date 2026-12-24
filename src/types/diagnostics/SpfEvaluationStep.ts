/** One mechanism or modifier the evaluation reached, in evaluation order. */
export type SpfEvaluationStep = {
  /** The domain whose record holds the term. */
  readonly domain: string
  /** 0 for the checked domain, +1 per include or redirect. */
  readonly depth: number
  readonly term: string
  /** Null when evaluating this term ended the check with an error. */
  readonly matched: boolean | null
}

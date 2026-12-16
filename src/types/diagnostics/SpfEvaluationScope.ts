/** The record being evaluated: its domain and how deep in includes it sits. */
export type SpfEvaluationScope = {
  readonly domain: string
  readonly depth: number
}

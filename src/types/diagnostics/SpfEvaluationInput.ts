/** Body of `POST /api/v1/domains/{id}/dns/spf-evaluation`. */
export type SpfEvaluationInput = {
  readonly ip: string
  readonly sender?: string | undefined
  readonly helo?: string | undefined
}

/** True when both `AI_GATEWAY_URL` and `AI_GATEWAY_KEY` are set to non-blank values. */
export function isAiGatewayConfigured(): boolean {
  return (
    Boolean(process.env.AI_GATEWAY_URL?.trim()) &&
    Boolean(process.env.AI_GATEWAY_KEY?.trim())
  )
}

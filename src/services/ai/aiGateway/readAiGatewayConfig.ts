import type { AiGatewayConfig } from '../contracts/AiGatewayConfig'

/**
 * Reads the AI gateway URL and key from `AI_GATEWAY_URL` and `AI_GATEWAY_KEY`.
 * Throws when either is missing so a harness run never falls back to a metered
 * provider key.
 */
export function readAiGatewayConfig(): AiGatewayConfig {
  const baseUrl = process.env.AI_GATEWAY_URL?.trim().replace(/\/+$/, '')
  const apiKey = process.env.AI_GATEWAY_KEY?.trim()
  if (!baseUrl || !apiKey) {
    throw new Error(
      'AI_GATEWAY_URL and AI_GATEWAY_KEY must both be set to use the AI gateway lane',
    )
  }
  return { baseUrl, apiKey }
}

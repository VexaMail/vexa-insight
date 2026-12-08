import type { AIProviderAdapter } from '../contracts'
import { createAnthropicAdapter } from '../providers/anthropic/createAnthropicAdapter'
import { readAiGatewayConfig } from './readAiGatewayConfig'

/**
 * The Anthropic adapter pointed at the AI gateway: base URL and key from the
 * environment, model from `AI_GATEWAY_MODEL`. Nothing is read from Settings.
 */
export function createAiGatewayAdapter(): AIProviderAdapter {
  // Gateway alias used when `AI_GATEWAY_MODEL` is unset.
  const defaultModel = 'claude-best'
  const { baseUrl, apiKey } = readAiGatewayConfig()
  const model = process.env.AI_GATEWAY_MODEL?.trim() || defaultModel
  return createAnthropicAdapter(apiKey, model, baseUrl)
}

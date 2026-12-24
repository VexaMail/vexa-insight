import { readAiGatewayConfig } from '../aiGateway/readAiGatewayConfig'
import type { AiEvalCallParams, ProviderRawResponse } from '../contracts'
import { createAnthropicAdapter } from '../providers/anthropic/createAnthropicAdapter'
import { resolveRequestOptions } from '../use-cases/resolveRequestOptions'

/**
 * Sends one prompt to the gateway through the production adapter, so the
 * harness exercises the same request and reads the answer the same way.
 */
export async function callAiGatewayLane(
  params: AiEvalCallParams,
): Promise<ProviderRawResponse> {
  const { baseUrl, apiKey } = readAiGatewayConfig()
  return createAnthropicAdapter(apiKey, params.model, baseUrl).complete(
    params.systemPrompt,
    params.userPrompt,
    resolveRequestOptions(params, params.maxTokens),
  )
}

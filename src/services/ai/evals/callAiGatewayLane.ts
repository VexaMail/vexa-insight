import { readAiGatewayConfig } from '../aiGateway/readAiGatewayConfig'
import type {
  AiEvalCallParams,
  AnthropicMessagesRequest,
  ProviderRawResponse,
} from '../contracts'
import { mapProviderError } from '../providers/shared/providerError'

/**
 * Sends one prompt to the gateway's Anthropic-compatible `/v1/messages`.
 *
 * The response is mapped to `ProviderRawResponse` so harness output and
 * production output are the same shape and can be compared directly.
 */
export async function callAiGatewayLane(
  params: AiEvalCallParams,
): Promise<ProviderRawResponse> {
  const { baseUrl, apiKey } = readAiGatewayConfig()
  const request: AnthropicMessagesRequest = {
    model: params.model,
    max_tokens: params.maxTokens,
    system: params.systemPrompt,
    messages: [{ role: 'user', content: params.userPrompt }],
    // Claude 5 models think by default; the parser reads a single text block.
    thinking: { type: 'disabled' },
  }

  const start = Date.now()
  const response = await fetch(`${baseUrl}/v1/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(params.timeoutMs),
  })
  const durationMs = Date.now() - start

  if (!response.ok) {
    throw mapProviderError('anthropic', response.status, await response.text())
  }

  const json = (await response.json()) as {
    content: { type: string; text: string }[]
    model: string
    usage?: { input_tokens: number; output_tokens: number }
  }

  const textBlock = json.content.find((c) => c.type === 'text')

  return {
    content: textBlock?.text ?? '',
    model: json.model,
    tokensUsed: json.usage
      ? json.usage.input_tokens + json.usage.output_tokens
      : null,
    durationMs,
  }
}

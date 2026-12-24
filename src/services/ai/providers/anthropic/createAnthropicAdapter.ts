import type {
  AIProviderAdapter,
  AnthropicMessagesResponse,
  ProviderRawResponse,
  ProviderRequestOptions,
} from '../../contracts'
import { postJsonWithTiming } from '../shared/postJsonWithTiming'
import { mapProviderError } from '../shared/providerError'
import { resolveEffectiveModel } from '../shared/resolveEffectiveModel'
import { buildAnthropicMessagesRequest } from './buildAnthropicMessagesRequest'
import { parseAnthropicMessagesResponse } from './parseAnthropicMessagesResponse'

/** Anthropic (Claude) messages API adapter. */
export function createAnthropicAdapter(
  apiKey: string,
  model?: string | null,
  baseUrl = 'https://api.anthropic.com',
): AIProviderAdapter {
  const resolvedModel = resolveEffectiveModel('anthropic', model)

  return {
    providerId: 'anthropic',
    model: resolvedModel,

    async complete(
      systemPrompt: string,
      userPrompt: string,
      options: ProviderRequestOptions,
    ): Promise<ProviderRawResponse> {
      const request = buildAnthropicMessagesRequest(
        resolvedModel,
        systemPrompt,
        userPrompt,
        options,
      )
      const { response, durationMs } = await postJsonWithTiming(
        `${baseUrl}/v1/messages`,
        {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          'x-api-key': apiKey,
        },
        request,
        options.timeoutMs,
      )
      if (!response.ok) {
        throw mapProviderError(
          'anthropic',
          response.status,
          await response.text(),
        )
      }
      const json = (await response.json()) as AnthropicMessagesResponse
      return parseAnthropicMessagesResponse(json, durationMs)
    },
  }
}

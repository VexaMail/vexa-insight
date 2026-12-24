import { AI_THINKING_TOKEN_RESERVE } from '@/constants/ai'
import { supportsAnthropicTemperature } from '@/utils/ai'
import type {
  AnthropicMessagesRequest,
  ProviderRequestOptions,
} from '../../contracts'

/**
 * `temperature` only goes to the model generations that still accept it. The
 * later ones think unless told otherwise, and that counts as output, so they
 * get room for it and, where the effort setting is known to exist, a low one.
 */
export function buildAnthropicMessagesRequest(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  options: ProviderRequestOptions,
): AnthropicMessagesRequest {
  const takesTemperature = supportsAnthropicTemperature(model)
  return {
    model,
    max_tokens: takesTemperature
      ? options.maxTokens
      : options.maxTokens + AI_THINKING_TOKEN_RESERVE,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
    ...(takesTemperature ? { temperature: options.temperature } : {}),
    ...(/^claude-[a-z]+-5/.test(model)
      ? { output_config: { effort: 'low' } }
      : {}),
  }
}

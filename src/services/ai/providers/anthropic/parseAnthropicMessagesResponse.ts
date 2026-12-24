import type {
  AnthropicMessagesResponse,
  ProviderRawResponse,
} from '../../contracts'
import { cutOffAnswerError } from '../shared/cutOffAnswerError'

export function parseAnthropicMessagesResponse(
  json: AnthropicMessagesResponse,
  durationMs: number,
): ProviderRawResponse {
  const reason = json.stop_reason ?? ''
  if (reason === 'max_tokens' || reason === 'model_context_window_exceeded') {
    throw cutOffAnswerError(reason)
  }
  // An answer can hold several text blocks, before and after its reasoning.
  const text = json.content
    .map((block) => (block.type === 'text' ? (block.text ?? '') : ''))
    .join('')
  return {
    content: text,
    model: json.model,
    tokensUsed: json.usage
      ? json.usage.input_tokens + json.usage.output_tokens
      : null,
    durationMs,
  }
}

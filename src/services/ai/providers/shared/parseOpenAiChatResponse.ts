import type {
  OpenAiChatCompletionResponse,
  ProviderRawResponse,
} from '../../contracts'
import { cutOffAnswerError } from './cutOffAnswerError'

export function parseOpenAiChatResponse(
  json: OpenAiChatCompletionResponse,
  durationMs: number,
): ProviderRawResponse {
  const choice = json.choices[0]
  if (choice?.finish_reason === 'length') throw cutOffAnswerError('length')
  return {
    content: choice?.message.content ?? '',
    model: json.model,
    tokensUsed: json.usage?.total_tokens ?? null,
    durationMs,
  }
}

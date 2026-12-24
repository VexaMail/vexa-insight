import type {
  GeminiGenerateContentResponse,
  ProviderRawResponse,
} from '../../contracts'
import { cutOffAnswerError } from '../shared/cutOffAnswerError'
import { noGeminiAnswerError } from './noGeminiAnswerError'

export function parseGeminiGenerateContentResponse(
  json: GeminiGenerateContentResponse,
  fallbackModel: string,
  durationMs: number,
): ProviderRawResponse {
  const { content, finishReason } = json.candidates?.[0] ?? {}
  if (finishReason === 'MAX_TOKENS') throw cutOffAnswerError(finishReason)
  const parts = content?.parts ?? []
  const text = parts.map((part) => part.text ?? '').join('')
  if (text === '') throw noGeminiAnswerError(json)
  return {
    content: text,
    model: json.modelVersion ?? fallbackModel,
    tokensUsed: json.usageMetadata?.totalTokenCount ?? null,
    durationMs,
  }
}

import type { GeminiGenerateContentResponse } from '../../contracts'
import { AIServiceErrorException } from '../../core/AiServiceErrorException'

/** Gemini answered without text: a blocked prompt or a stopped candidate. */
export function noGeminiAnswerError({
  promptFeedback,
  candidates,
}: GeminiGenerateContentResponse): AIServiceErrorException {
  const reason = promptFeedback?.blockReason ?? candidates?.[0]?.finishReason
  return new AIServiceErrorException(
    'MALFORMED_RESPONSE',
    `The AI service returned no answer (${reason ?? 'no reason given'}).`,
  )
}

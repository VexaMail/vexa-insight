import { AI_THINKING_TOKEN_RESERVE } from '@/constants/ai'
import { supportsGeminiTemperature } from '@/utils/ai'
import type { ProviderRequestOptions } from '../../contracts'

/**
 * `temperature` is only sent to the pre-3 families: Gemini 3 accepts the
 * field but its guide warns that overriding the default 1.0 can loop or
 * degrade reasoning output, so those models get the provider default.
 */
export function buildGeminiGenerateContentBody(
  model: string,
  systemPrompt: string,
  userPrompt: string,
  options: ProviderRequestOptions,
) {
  return {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ parts: [{ text: userPrompt }] }],
    generationConfig: {
      // Gemini reasons by default from 2.5 on.
      maxOutputTokens: /^gemini-(?:2\.5|[3-9])/.test(model)
        ? options.maxTokens + AI_THINKING_TOKEN_RESERVE
        : options.maxTokens,
      ...(supportsGeminiTemperature(model)
        ? { temperature: options.temperature }
        : {}),
      responseMimeType: 'application/json',
    },
  }
}

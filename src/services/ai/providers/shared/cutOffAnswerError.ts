import { AIServiceErrorException } from '../../core/AiServiceErrorException'

/**
 * The error for an answer that stopped at the output limit. It must not reach
 * the JSON repair, which would close a cut finding and show it as complete.
 */
export function cutOffAnswerError(reason: string): AIServiceErrorException {
  return new AIServiceErrorException(
    'MALFORMED_RESPONSE',
    'The AI answer was cut off at its length limit. Try again, or choose another model in Settings.',
    `Stopped on ${reason}`,
  )
}

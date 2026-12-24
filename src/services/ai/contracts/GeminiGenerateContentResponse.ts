/** The fields of a Gemini `generateContent` reply the adapter reads. */
export type GeminiGenerateContentResponse = {
  /** Absent when the prompt was blocked. */
  candidates?: {
    /** Without parts when the answer was stopped before any text. */
    content?: { parts?: { text?: string }[] }
    finishReason?: string
  }[]
  promptFeedback?: { blockReason?: string }
  modelVersion?: string
  usageMetadata?: {
    promptTokenCount: number
    candidatesTokenCount: number
    totalTokenCount: number
  }
}

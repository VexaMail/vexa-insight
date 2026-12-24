export type GeminiModelsPage = {
  models: {
    name: string
    displayName: string
    description?: string
    supportedGenerationMethods: string[]
  }[]
  nextPageToken?: string
}

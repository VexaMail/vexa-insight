export type AnthropicModelsPage = {
  data: { id: string; display_name: string; type: string }[]
  has_more: boolean
  last_id: string | null
}

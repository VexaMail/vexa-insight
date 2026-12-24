export type SignedWebhookRequest = {
  url: string
  body: string
  signature: string | null
}

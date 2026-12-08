/** Where the AI gateway lives and the per-app key that authenticates to it. */
export type AiGatewayConfig = {
  /** Base URL without a trailing slash; endpoints are appended to it. */
  baseUrl: string
  apiKey: string
}

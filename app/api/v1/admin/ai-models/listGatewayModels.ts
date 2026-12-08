import { fetchAnthropicModels, readAiGatewayConfig } from '@/services/ai'
import { NextResponse } from 'next/server'

/** Lists `<AI_GATEWAY_URL>/v1/models` with the gateway key. */
export async function listGatewayModels(): Promise<NextResponse> {
  const { baseUrl, apiKey } = readAiGatewayConfig()
  try {
    return NextResponse.json({
      data: await fetchAnthropicModels(apiKey, baseUrl),
    })
  } catch (err) {
    console.error('[ai:models] failed to fetch gateway models:', err)
    return NextResponse.json(
      {
        error: {
          code: 'PROVIDER_ERROR',
          message: 'Failed to fetch models from the AI gateway.',
        },
      },
      { status: 502 },
    )
  }
}

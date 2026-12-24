import {
  createAnthropicAdapter,
  createGeminiAdapter,
  createOpenAiAdapter,
} from '@/services/ai'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { aiErrorResponse } from '../app/api/v1/ai/aiErrorResponse'
import { wrapProviderError } from '../src/services/ai/use-cases/wrapProviderError'

const answer = (body: unknown) => {
  const request = vi.fn(async (_url: string, _init: { body: string }) =>
    Promise.resolve(Response.json(body)),
  )
  vi.stubGlobal('fetch', request)
  return () =>
    JSON.parse(request.mock.calls[0]?.[1].body ?? '{}') as Record<
      string,
      unknown
    >
}
const options = { timeoutMs: 5000, maxTokens: 256, temperature: 0.2 }
const MODEL = 'claude-opus-5'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('an answer cut at the output limit', () => {
  it.each([
    [
      'Anthropic',
      createAnthropicAdapter('key', MODEL),
      {
        content: [{ type: 'text', text: '{"insights":[{"title":"Cu' }],
        stop_reason: 'max_tokens',
        model: MODEL,
      },
    ],
    [
      'OpenAI',
      createOpenAiAdapter('key', 'gpt-5'),
      {
        choices: [{ message: { content: '{' }, finish_reason: 'length' }],
        model: 'gpt-5',
      },
    ],
    [
      'Gemini',
      createGeminiAdapter('key', 'gemini-3-pro'),
      {
        candidates: [
          { content: { parts: [{ text: '{' }] }, finishReason: 'MAX_TOKENS' },
        ],
      },
    ],
  ])('from %s is an error, not a finding', async (_name, adapter, body) => {
    answer(body)
    await expect(adapter.complete('s', 'u', options)).rejects.toMatchObject({
      code: 'MALFORMED_RESPONSE',
      message: expect.stringContaining('cut off') as string,
    })
  })
})

describe('Claude models that think by default', () => {
  const body = {
    content: [
      { type: 'thinking', thinking: '' },
      { type: 'text', text: '{"a":' },
      { type: 'text', text: '1}' },
    ],
    stop_reason: 'end_turn',
    model: MODEL,
  }

  it('get room to think, a low effort and every text block read', async () => {
    const sent = answer(body)
    const raw = await createAnthropicAdapter('key', MODEL).complete(
      's',
      'u',
      options,
    )
    expect(raw.content).toBe('{"a":1}')
    expect(sent()).toMatchObject({
      max_tokens: 256 + 8192,
      output_config: { effort: 'low' },
    })
  })

  it.each([
    ['claude-sonnet-4-6', 256],
    ['claude-best', 256 + 8192],
  ])('leave the request of %s without an effort', async (model, maxTokens) => {
    const sent = answer(body)
    await createAnthropicAdapter('key', model).complete('s', 'u', options)
    expect(sent()).toMatchObject({ max_tokens: maxTokens })
    expect(sent()).not.toHaveProperty('output_config')
  })
})

it.each([
  [{ promptFeedback: { blockReason: 'SAFETY' } }, 'SAFETY'],
  [{ candidates: [{ finishReason: 'RECITATION' }] }, 'RECITATION'],
  [{ candidates: [{ content: {} }] }, 'no reason given'],
])('says why Gemini gave no answer: %j', async (body, reason) => {
  answer(body)
  await expect(
    createGeminiAdapter('key', 'gemini-3-pro').complete('s', 'u', options),
  ).rejects.toMatchObject({
    code: 'MALFORMED_RESPONSE',
    message: expect.stringContaining(reason) as string,
  })
})

describe('AI errors', () => {
  it('answer 504 when the provider takes too long, and are logged', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const timeout = new DOMException('Aborted due to timeout', 'TimeoutError')
    const response = aiErrorResponse(wrapProviderError(timeout), '[ai]')
    expect(response.status).toBe(504)
    expect(await response.json()).toMatchObject({ error: { code: 'TIMEOUT' } })
    expect(log).toHaveBeenCalledTimes(1)
  })

  it('do not repeat the message of an unrelated error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const error = Object.assign(new Error('no such table: x'), {
      code: 'SQLITE_ERROR',
    })
    const response = aiErrorResponse(error, '[ai]')
    expect(response.status).toBe(500)
    expect(JSON.stringify(await response.json())).not.toContain('no such table')
  })
})

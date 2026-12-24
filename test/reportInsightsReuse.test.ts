import { beforeEach, expect, it, vi } from 'vitest'
import { generateReportInsights } from '../src/services/ai/use-cases/generateReportInsights'

const provider = vi.hoisted(() => ({ model: 'one', complete: vi.fn() }))
vi.mock('@/services/reports', () => ({
  getReportById: async (id: number) =>
    Promise.resolve(id === 404 ? null : { id, rawXml: '<feedback/>' }),
}))
vi.mock('../src/services/ai/core/resolveProvider', () => ({
  resolveProvider: () => ({ providerId: 'openai', ...provider }),
}))
vi.mock('../src/services/ai/use-cases/toReportAnalysisInput', () => ({
  toReportAnalysisInput: vi.fn(),
}))
vi.mock('../src/services/ai/prompts/buildReportAnalysisPrompt', () => ({
  buildReportAnalysisPrompt: () => ({ systemPrompt: 's', userPrompt: 'u' }),
}))

beforeEach(() => {
  provider.complete.mockReset().mockResolvedValue({
    content: '{"insights":[]}',
    model: 'one',
    tokensUsed: 1,
    durationMs: 1,
  })
})

it('asks the provider once per report and model unless told to ask again', async () => {
  const first = await generateReportInsights({ reportId: 1 })
  expect(await generateReportInsights({ reportId: 1 })).toEqual(first)
  expect(provider.complete).toHaveBeenCalledTimes(1)

  await generateReportInsights({ reportId: 1, fresh: true })
  await generateReportInsights({ reportId: 2 })
  provider.model = 'two'
  await generateReportInsights({ reportId: 1 })
  expect(provider.complete).toHaveBeenCalledTimes(4)
})

it('does not keep a failed analysis', async () => {
  provider.complete.mockRejectedValueOnce(new Error('offline'))
  await expect(generateReportInsights({ reportId: 3 })).rejects.toThrow()
  await generateReportInsights({ reportId: 3 })
  expect(provider.complete).toHaveBeenCalledTimes(2)
})

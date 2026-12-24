import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const getPollStatus = vi.fn()
const getJobRunHistory = vi.fn()
const getIngestActivity = vi.fn()
const getPreviousIngestTotals = vi.fn()
const getProcessedMessages = vi.fn()

vi.mock('@/services/job', () => ({
  getPollStatus,
  getJobRunHistory,
  getIngestActivity,
  getPreviousIngestTotals,
}))

const canSeeMailboxActivity = vi.fn()

vi.mock('@/services/auth', () => ({ canSeeMailboxActivity }))

vi.mock('@/services/processed-messages', () => ({ getProcessedMessages }))

vi.mock('@/services/settings', () => ({
  getSettingsForAdmin: () => ({ ingestionIntervalMinutes: 60 }),
}))

describe('getIngestPageData', () => {
  const idleStatus = {
    isRunning: false,
    lastCheck: null,
    currentProcessed: 0,
    totalEmails: 0,
    processingEmails: 0,
    etaMs: 0,
    progressItems: { items: [], total: 0, page: 1, pageSize: 50 },
    activeJobRunId: null,
  }

  const lastRun = {
    id: 42,
    runAt: new Date('2026-01-15T10:00:00Z'),
    success: true,
    processed: 0,
    ingested: 0,
    errorCount: 0,
  }

  beforeAll(async () => {
    // Warm the service graph here, under the hook timeout: the first test
    // otherwise pays the cold import under its own 5 s limit and times out
    // when the full suite loads every worker at once.
    await import('@/services/ingest')
  })

  beforeEach(() => {
    vi.clearAllMocks()
    canSeeMailboxActivity.mockResolvedValue(true)
    getPollStatus.mockResolvedValue(idleStatus)
    getJobRunHistory.mockResolvedValue([lastRun])
    getIngestActivity.mockResolvedValue([])
    getPreviousIngestTotals.mockResolvedValue(null)
    getProcessedMessages.mockResolvedValue([])
  })

  it('lists the latest emails across runs when no job is requested', async () => {
    const { getIngestPageData } = await import('@/services/ingest')

    const data = await getIngestPageData()

    expect(getProcessedMessages).toHaveBeenCalledWith(50, undefined)
    expect(data.isHistoricalJobContext).toBe(false)
    expect(data.selectedRun).toBeNull()
  })

  it('scopes the emails to the run the user asked for', async () => {
    const { getIngestPageData } = await import('@/services/ingest')

    const data = await getIngestPageData(42)

    expect(getProcessedMessages).toHaveBeenCalledWith(50, 42)
    expect(data.isHistoricalJobContext).toBe(true)
    expect(data.selectedRun?.id).toBe(42)
  })

  it('hides subjects and errors from a caller restricted to some domains', async () => {
    canSeeMailboxActivity.mockResolvedValue(false)
    getJobRunHistory.mockResolvedValue([
      { ...lastRun, errorSummary: 'secret error' },
    ])
    getPollStatus.mockResolvedValue({
      ...idleStatus,
      statusText: 'Starting account 1/1: secret.example.com',
      progressItems: {
        items: [
          {
            id: '1',
            label: 'secret subject',
            status: 'done',
            steps: [{ label: 'secret step', status: 'done' }],
          },
        ],
        total: 1,
        page: 1,
        pageSize: 50,
      },
    })
    const { getIngestPageData } = await import('@/services/ingest')

    const data = await getIngestPageData(42)

    expect(data.pollStatus.progressItems.total).toBe(1)
    expect(JSON.stringify(data)).not.toContain('secret')
  })

  it('carries the daily activity used by the ingestion chart', async () => {
    getIngestActivity.mockResolvedValue([
      {
        date: '2026-01-15',
        successfulRuns: 2,
        failedRuns: 0,
        processed: 9,
        ingested: 7,
        errors: 0,
      },
    ])
    const { getIngestPageData } = await import('@/services/ingest')

    const data = await getIngestPageData()

    expect(getIngestActivity).toHaveBeenCalledWith(30, expect.any(Date))
    // Both windows must meet at the same instant.
    expect(getPreviousIngestTotals.mock.calls[0]).toEqual(
      getIngestActivity.mock.calls[0],
    )
    expect(data.activity[0]?.ingested).toBe(7)
  })
})

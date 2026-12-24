import { buildReportKpiTiles, computeReportStats } from '@/utils/reports'
import { describe, expect, it } from 'vitest'

const none = { messages: [], spfAligned: [], dkimAligned: [], dmarcPass: [] }

function rates(total: number, passing: number, spf: number) {
  const stats = computeReportStats(
    {
      totalMessages: total,
      spfAlignedCount: spf,
      dkimAlignedCount: passing,
      bothAlignedCount: 0,
      dmarcPassCount: passing,
    },
    0,
  )
  return Object.fromEntries(
    buildReportKpiTiles(stats, none).map((tile) => [
      tile.id,
      [tile.value, tile.verdict?.label],
    ]),
  )
}

describe('buildReportKpiTiles', () => {
  it('does not round a few failing messages up to a pass', () => {
    expect(rates(5000, 4998, 2)).toMatchObject({
      dmarc: ['99.9%', 'Partial'],
      dkim: ['99.9%', 'Partial'],
      spf: ['0.1%', 'Partial'],
    })
  })

  it('says pass only for every message and fail only for none', () => {
    expect(rates(5000, 5000, 0)).toMatchObject({
      dmarc: ['100.0%', 'Pass'],
      dkim: ['100.0%', 'Pass'],
      spf: ['0.0%', 'Fail'],
    })
    expect(rates(0, 0, 0)).toMatchObject({ dmarc: ['No data', undefined] })
  })
})

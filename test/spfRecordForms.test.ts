import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { analyzeSpfRecord } from '../src/services/diagnostics/analyzeSpfRecord'
import { deriveSpfSummary } from '../src/services/diagnostics/deriveSpfSummary'
import { mockResolveTxt } from './mockResolveTxt'
import { findSpfCheck } from './setup/findSpfCheck'
import { freshSpfTreeState } from './setup/freshSpfTreeState'
import { loadBuildSpfTreeNode } from './setup/loadBuildSpfTreeNode'
import { mockSpfZone } from './setup/mockSpfZone'
import { SPF_CATEGORY } from './setup/spfCategoryNames'

vi.mock('node:dns/promises', () => ({
  default: { resolveTxt: mockResolveTxt },
}))

beforeAll(async () => {
  await loadBuildSpfTreeNode()
}, 60_000)

afterEach(() => {
  vi.resetAllMocks()
})

async function treeOf(zone: Record<string, string>) {
  const buildSpfTreeNode = await loadBuildSpfTreeNode()
  mockSpfZone(zone)
  return buildSpfTreeNode('example.com', 0, freshSpfTreeState())
}

describe('the SPF lookup tree', () => {
  it('counts a record again each time it is included', async () => {
    const root = await treeOf({
      'example.com': 'v=spf1 include:a.example include:b.example -all',
      'a.example': 'v=spf1 include:c.example -all',
      'b.example': 'v=spf1 include:c.example -all',
      'c.example': 'v=spf1 a mx -all',
    })
    const repeated = root?.children[1]?.children[0]

    expect(repeated).toMatchObject({ cycleDetected: false, lookupCount: 2 })
    expect(root?.lookupCount).toBe(8)
  })

  it('counts ptr, and mechanisms written in capitals', async () => {
    const root = await treeOf({
      'example.com': 'V=SPF1 PTR ptr:example.net MX Include:a.example -ALL',
      'a.example': 'v=spf1 a -all',
    })

    expect(root?.lookupCount).toBe(5)
  })
})

describe('the SPF record of a domain', () => {
  it('is found in any letter case', () => {
    expect(deriveSpfSummary([['V=SPF1 -ALL']])).toMatchObject({
      spf: 'V=SPF1 -ALL',
      spfValid: true,
    })
  })

  it('is not confused with a version that only starts the same', () => {
    expect(
      deriveSpfSummary([['v=spf10 -all'], ['v=spf1 mx -all']]),
    ).toMatchObject({ spf: 'v=spf1 mx -all', spfValid: true })
  })

  it('needs no "all" when it redirects', () => {
    const spf = 'v=spf1 redirect=_spf.example.com'
    const checks = analyzeSpfRecord(spf, [spf])

    expect(
      findSpfCheck(checks, SPF_CATEGORY.syntax, 'Contains "all" mechanism')
        ?.passed,
    ).toBe(true)
  })

  it.each([
    ['v=spf1 mx -all', true],
    ['v=spf1 a -all', true],
    ['v=spf1 exists:%{i}.example.com -all', true],
    ['v=spf1 redirect=_spf.example.com', true],
    ['v=spf1 redirect=_spf.example.com -all', false],
    ['v=spf1 -all', false],
  ])('%s defines senders: %s', (spf, passed) => {
    expect(
      findSpfCheck(
        analyzeSpfRecord(spf, [spf]),
        SPF_CATEGORY.scope,
        'Authorized senders defined',
      )?.passed,
    ).toBe(passed)
  })
})

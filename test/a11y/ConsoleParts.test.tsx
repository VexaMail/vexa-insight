import { AuthResultPopover, DomainRowAction } from '@/components/domains'
import { IngestHealthPanel } from '@/components/ingest'
import { FilterCombobox, IpFact } from '@/components/ips'
import { ReportFact, XmlViewer } from '@/components/reports'
import { Breadcrumbs } from '@/components/ui'
import type { IngestHealth } from '@/types/ingest'
import { render, screen } from '@testing-library/react'
import type * as Navigation from 'next/navigation'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof Navigation>()),
  usePathname: () => '/domains/example.com',
  useSearchParams: () => new URLSearchParams(),
}))

const now = new Date('2026-12-01T10:00:00Z')
const health: IngestHealth = {
  now,
  intervalMinutes: 0,
  scheduler: 'idle',
  nextRunAt: null,
  isRunning: false,
  runs: {
    lastRunAt: null,
    lastRunSuccess: null,
    lastProcessed: 0,
    lastIngested: 0,
    lastErrorCount: 0,
    lastErrorSummary: null,
    lastDurationMs: null,
    lastSuccessAt: null,
    failedRuns24h: 0,
    runs24h: 0,
  },
  mailboxes: [],
  reports: { lastIngestedAt: now, lastPeriodEnd: now },
}
const failing = {
  id: 1,
  name: 'Reports',
  lastSuccessAt: null,
  lastErrorAt: now,
  lastError: 'refused',
}

describe('console parts accessibility', () => {
  const violations = async (content: ReactNode) => {
    const { container } = render(
      <main>
        <h1>Console</h1>
        <h2>Section</h2>
        {content}
      </main>,
    )
    return (await axe(container)).violations
  }

  it('says where each icon link goes', async () => {
    const found = await violations(
      <>
        <Breadcrumbs />
        <DomainRowAction
          href="/domains/example.com"
          title="Domain detail"
          label="Detail of example.com"
          icon={<svg aria-hidden />}
        />
      </>,
    )
    expect(found).toEqual([])
    expect(screen.getByRole('link', { name: 'Overview' })).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Detail of example.com' }),
    ).toBeVisible()
  })

  it('reads a verdict as it shows it, then its detail', () => {
    render(
      <AuthResultPopover detail="SPF: 9 of 9 pass">Pass</AuthResultPopover>,
    )
    expect(
      screen.getByRole('button', { name: 'Pass. SPF: 9 of 9 pass' }),
    ).toBeVisible()
  })

  it('names a filter and what it is set to', async () => {
    const found = await violations(
      <FilterCombobox
        label="Country"
        value=""
        onChange={vi.fn()}
        items={[]}
        placeholder="All Countries"
        emptyText="None"
      />,
    )
    expect(found).toEqual([])
    expect(
      screen.getByRole('combobox', { name: 'Country: All Countries' }),
    ).toBeVisible()
  })

  it('keeps every fact inside its list', async () => {
    const found = await violations(
      <>
        <dl>
          <IpFact label="Country" icon={<svg />} sub="Europe">
            Spain
          </IpFact>
        </dl>
        <dl>
          <ReportFact label="Reporter" icon={<svg />}>
            example.net
          </ReportFact>
        </dl>
        <IngestHealthPanel health={health} />
      </>,
    )
    expect(found).toEqual([])
  })

  it('keeps the last error of a mailbox inside its list', async () => {
    expect(
      await violations(
        <IngestHealthPanel health={{ ...health, mailboxes: [failing] }} />,
      ),
    ).toEqual([])
  })

  it('lets the keyboard reach a long report', () => {
    render(<XmlViewer rawXml="<feedback/>" />)
    expect(screen.getByRole('region', { name: 'Report XML' })).toHaveAttribute(
      'tabindex',
      '0',
    )
  })
})

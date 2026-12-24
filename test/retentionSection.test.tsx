// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RetentionSection } from '../src/components/settings/RetentionSection'

describe('RetentionSection', () => {
  afterEach(cleanup)

  it('shows each stored period, also one the list does not offer', () => {
    render(
      <RetentionSection
        values={{
          retentionReportsDays: 730,
          retentionProcessedMessagesDays: 0,
          retentionAuditLogDays: 120,
          retentionPollEventsDays: 90,
        }}
        onChange={vi.fn()}
      />,
    )
    const shown = (name: string) =>
      screen.getByRole('combobox', { name }).textContent
    expect(shown('Reports')).toBe('2 years')
    expect(shown('Processed mail log')).toBe('Forever')
    expect(shown('Audit log')).toBe('120 days')
    expect(shown('Job log')).toBe('90 days')
  })
})

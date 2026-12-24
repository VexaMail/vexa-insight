import { buildExportHrefs } from '@/utils/csv'
import { describe, expect, it } from 'vitest'

describe('buildExportHrefs', () => {
  it('keeps the filters in both formats and drops empty ones', () => {
    expect(
      buildExportHrefs('/api/v1/reports/export', {
        days: 30,
        org: 'A & B',
        domain: '',
        cause: null,
        from: ['2026-01-01', '2026-01-02'],
      }),
    ).toEqual({
      csv: '/api/v1/reports/export?days=30&org=A+%26+B&format=csv',
      json: '/api/v1/reports/export?days=30&org=A+%26+B',
    })
  })

  it('links the bare path without filters', () => {
    expect(buildExportHrefs('/x')).toEqual({ csv: '/x?format=csv', json: '/x' })
  })
})
